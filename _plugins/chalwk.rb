# frozen_string_literal: true
# Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.

require "cgi"
require "date"
require "json"
require "pathname"
require "tzinfo"

module Chalwk
  CONTENT_DIRS = %w[journals education guides policies].freeze
  # A tool is an .html file in any folder, except the ones in TOOLS_SKIP_DIRS and
  # the files matching TOOLS_SKIP_FILES. It is either a standalone page (no front
  # matter, copied as it is) or a page that uses one of TOOL_LAYOUTS.
  #
  # A tool is listed in the section whose folder it sits in, so education/x.html
  # appears under Education. Anywhere else it is listed under Web Tools, with a
  # leading tools/ left out of its folder path.
  TOOLS_DIR = "tools"
  TOOLS_SKIP_DIRS = %w[assets].freeze
  # Site verification files, such as the one Google Search Console asks for.
  TOOLS_SKIP_FILES = [/\Agoogle[0-9a-f]+\.html\z/i].freeze
  TOOL_LAYOUTS = %w[tool app].freeze
  MARKDOWN_EXTS = %w[.md .markdown].freeze

  # YAML only turns "YYYY-MM-DD HH:MM:SS" into a Time. "YYYY-MM-DD HH:MM" and
  # quoted values stay strings, which lets us read them as local wall-clock time.
  TIMESTAMP = /\A(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?\z/.freeze

  Stamp = Struct.new(:time, :has_time) do
    def iso
      time.strftime(has_time ? "%Y-%m-%dT%H:%M:%S%:z" : "%Y-%m-%d")
    end

    def date_display
      time.strftime("%-d %B %Y")
    end

    def display
      return date_display unless has_time

      "#{date_display}, #{time.strftime('%-I:%M %P')} #{time.zone}"
    end
  end

  # State for one build. The generator creates it, the render hooks fill it.
  class Build
    attr_reader :site, :search_docs
    attr_accessor :search_page

    def initialize(site)
      @site = site
      @search_docs = []
    end

    def baseurl
      site.config["baseurl"].to_s
    end

    def link_key(path)
      path.to_s.sub(%r{\A/+}, "").downcase
    end

    # Source path (lowercased, so links survive case differences on Windows)
    # mapped to the URL that file ends up at, permalink overrides included.
    def link_map
      @link_map ||= begin
        map = {}
        (site.pages + site.documents).each { |doc| map[link_key(doc.relative_path)] = doc.url }
        site.static_files.each { |file| map[link_key(file.relative_path)] = file.url }
        map
      end
    end
  end

  class << self
    attr_reader :build

    def start(site)
      @build = Build.new(site)
    end

    def zone(site)
      name = site.config["timezone"] || "Pacific/Auckland"
      (@zones ||= {})[name] ||= TZInfo::Timezone.get(name)
    end

    def stamp(site, value, where, field)
      case value
      when nil, ""
        nil
      when Time
        Jekyll.logger.warn("Front matter:", "#{where}: #{field} has seconds or a UTC offset, which YAML treats as " \
                                            "absolute time, so it can land hours off. Write it as YYYY-MM-DD HH:MM " \
                                            "to use New Zealand time.")
        Stamp.new(zone(site).to_local(value.getutc), true)
      when Date
        local_stamp(site, [value.year, value.month, value.day, 0, 0, 0], false)
      else
        match = TIMESTAMP.match(value.to_s.strip)
        unless match
          raise Jekyll::Errors::FatalException,
                "#{where}: #{field} must look like 2026-05-11 09:30 (got #{value.inspect})"
        end

        local_stamp(site, match.captures.map(&:to_i), !match[4].nil?)
      end
    end

    def humanize(segment)
      segment.to_s.split(/[-_\s]+/).reject(&:empty?)
             .map { |word| word.match?(/[A-Z]/) ? word : word.capitalize }.join(" ")
    end

    def slug(value)
      value.to_s.downcase.gsub(/[^a-z0-9]+/, "-").gsub(/\A-+|-+\z/, "")
    end

    def plain_text(html)
      text = html.gsub(%r{<(script|style)\b.*?</\1>}mi, " ").gsub(/<[^>]+>/, " ")
      CGI.unescapeHTML(text).gsub(/\s+/, " ").strip
    end

    # A page with front matter that uses a tool layout.
    def tool_page?(page)
      page.ext == ".html" && TOOL_LAYOUTS.include?(page.data["layout"])
    end

    # Where a tool is listed. Returns [section, folders inside that section], or
    # nil for files that are not tools. An index.html is the tool that owns its
    # folder, so that folder is not a category of its own.
    def tool_placement(relative_path)
      parts = relative_path.sub(%r{\A/+}, "").split("/")
      file = parts.pop
      return if TOOLS_SKIP_DIRS.include?(parts.first)
      return if TOOLS_SKIP_FILES.any? { |pattern| pattern.match?(file) }

      section = CONTENT_DIRS.include?(parts.first) ? parts.first : "tools"
      parts.shift if section != "tools" || parts.first == TOOLS_DIR
      parts.pop if File.basename(file, ".*") == "index"
      [section, parts]
    end

    # The URL a page gets when its front matter has no permalink.
    def default_permalink(relative_path)
      parts = relative_path.split("/")
      parts[-1] = File.basename(parts[-1], ".*")
      parts.pop if parts.last == "index" && parts.size > 1
      "/#{parts.map { |part| slug(part) }.join('/')}/"
    end

    private

    def local_stamp(site, parts, has_time)
      tz = zone(site)
      naive = Time.utc(*parts)
      utc = begin
        # dst: true picks the first occurrence of the repeated hour in April.
        tz.local_to_utc(naive, true)
      rescue TZInfo::PeriodNotFound
        # The hour skipped when clocks go forward in September does not exist.
        tz.local_to_utc(naive + 3600, true)
      end
      Stamp.new(tz.to_local(utc), has_time)
    rescue ArgumentError => e
      raise Jekyll::Errors::FatalException, "Invalid date #{parts.inspect}: #{e.message}"
    end
  end

  # Kramdown leaves bare URLs as plain text, even with GFM input. This runs
  # after conversion and wraps every http(s) URL found in plain text, in or out
  # of a table cell. Text inside links, code, and pre blocks is left alone, and
  # tag attributes are never touched because only the text between tags is read.
  module Autolink
    MARKUP = /(<!--.*?-->|<[^>]*>)/m.freeze
    OPENING = %r{\A<([a-z][a-z0-9]*)\b}i.freeze
    CLOSING = %r{\A</([a-z][a-z0-9]*)}i.freeze
    SKIP = %w[a code pre kbd script style textarea].freeze

    # Kramdown has already escaped the text, so a literal & only appears as
    # &amp;. Any other & starts an entity such as &quot;. Curly quotes are
    # written out as characters, so they end a URL too, which keeps a quoted
    # URL from swallowing its closing quote.
    URL = %r{\bhttps?://(?:&amp;|[^\s<>"&\u2018\u2019\u201C\u201D])+}i.freeze
    TRAILING = /(?:[.,:!?'*]|(?<!&amp);)+\z/.freeze

    class << self
      def rewrite(html)
        skip = 0
        parts = html.split(MARKUP).each_with_index.map do |part, i|
          if i.even?
            skip.zero? ? link(part) : part
          else
            skip += 1 if skipped?(part[OPENING, 1])
            skip -= 1 if skipped?(part[CLOSING, 1]) && skip.positive?
            part
          end
        end
        parts.join
      end

      private

      def skipped?(name)
        !name.nil? && SKIP.include?(name.downcase)
      end

      def link(text)
        text.gsub(URL) do |match|
          url = trim(match)
          %(<a href="#{url}" rel="noopener noreferrer">#{url}</a>#{match[url.length..]})
        end
      end

      # Sentence punctuation and an unmatched closing bracket after a URL belong
      # to the sentence, not the link.
      def trim(url)
        loop do
          shorter = url.sub(TRAILING, "")
          shorter = shorter.chomp(")") if shorter.end_with?(")") && shorter.count(")") > shorter.count("(")
          return url if shorter == url

          url = shorter
        end
      end
    end
  end

  # Rewrites relative links in converted page content. A link is resolved
  # against the folder of the SOURCE file and replaced with the URL of the file
  # it points to, so permalink overrides never break it:
  #
  #   [halo](../journals/halo.md)  becomes  /journals/halo/halo/
  module Links
    TAG = /<(?:a|img|source|video|audio|track)\b[^>]*>/i.freeze
    ATTRIBUTE = /(\s)(href|src|poster)=(["'])(.*?)\3/m.freeze
    SCHEME = /\A[a-z][a-z0-9+.\-]*:/i.freeze

    class << self
      # Only real tags are matched. Code samples are HTML-escaped by this point,
      # so an href inside a code block is never touched.
      def rewrite(page, html)
        dir = File.dirname(page.relative_path)
        html.gsub(TAG) do |tag|
          tag = tag.gsub(ATTRIBUTE) do |attribute|
            match = Regexp.last_match
            target = resolve(page, dir, match[4])
            target ? "#{match[1]}#{match[2]}=#{match[3]}#{target}#{match[3]}" : attribute
          end
          lazy_image(tag)
        end
      end

      private

      def lazy_image(tag)
        return tag unless tag.match?(/\A<img\b/i) && !tag.match?(/\sloading=/i)

        tag.sub(/\A<img\b/i, '<img loading="lazy" decoding="async"')
      end

      def resolve(page, dir, href)
        return if href.empty? || href.start_with?("#", "/") || href.match?(SCHEME)

        path, suffix = href.match(/\A([^?#]*)(.*)\z/m).captures
        return if path.empty?

        build = Chalwk.build
        target = (Pathname.new(dir) + Jekyll::URL.unescape_path(path)).cleanpath.to_s
        found = candidates(target).find { |c| build.link_map.key?(c) } unless target.start_with?("..")
        return "#{build.baseurl}#{build.link_map[found]}#{suffix}" if found

        report(page, href)
        nil
      end

      # A link may name the file, the file without .md, or a folder with an index.
      def candidates(target)
        folder = target == "." ? "" : "#{target}/"
        [target, "#{target}.md", "#{folder}index.md", "#{folder}index.html"].map(&:downcase)
      end

      def report(page, href)
        message = "#{page.relative_path}: no file matches relative link #{href}"
        raise Jekyll::Errors::FatalException, message if Chalwk.build.site.config.dig("catalog", "strict_links")

        Jekyll.logger.warn("Link:", message)
      end
    end
  end

  # Collects plain text from every converted entry and writes it to
  # assets/search-index.json. The browser searches that file directly.
  module Search
    HEADING = %r{<h([23])\b[^>]*\bid="([^"]+)"[^>]*>(.*?)</h\1>}m.freeze

    class << self
      # h2 and h3 headings with their ids, for the "On this page" list and the index.
      def headings(html)
        html.scan(HEADING).map do |level, id, inner|
          { "level" => level.to_i, "id" => id, "text" => Chalwk.plain_text(inner) }
        end
      end

      def collect(page)
        build = Chalwk.build
        html = page.content
        toc = headings(html)

        build.search_docs << {
          "t" => page.data["title"].to_s,
          "d" => page.data["description"].to_s,
          "u" => build.baseurl + page.url,
          "s" => page.data["section_title"].to_s,
          "i" => page.data["section"].to_s,
          "c" => page.data["category_title"].to_s,
          "m" => page.data["created_date"].to_s,
          "h" => toc.map { |h| h["text"] }.join(" "),
          "b" => Chalwk.plain_text(html)
        }
      end

      def emit
        build = Chalwk.build
        return unless build&.search_page

        docs = build.search_docs.sort_by { |d| d["u"] }
        build.search_page.output = JSON.generate("v" => 1, "docs" => docs)
      end
    end
  end

  # Jekyll hands the layout a snapshot of `page` taken before the content is
  # converted, so data added during conversion is not visible there. The layout
  # reads headings from the converted `content` instead.
  module Filters
    def toc_headings(html)
      Chalwk::Search.headings(html.to_s)
    end
  end

  # Classifies content by folder, parses dates in the site time zone, and
  # builds site.data.catalog, which the landing pages and the home page read.
  class Catalog < Jekyll::Generator
    safe true
    priority :highest

    def generate(site)
      @site = site
      build = Chalwk.start(site)
      sections = site.data["sections"] || []
      @titles = sections.to_h { |s| [s["id"], s["title"]] }
      @urls = sections.to_h { |s| [s["id"], s["url"]] }

      pairs = []
      site.pages.each do |page|
        prepare_dates(page)
        entry = build_entry(page)
        pairs << [page, entry] if entry
      end

      entries = pairs.map(&:last)
      # Tools join the entries of the section they sit in. Standalone tools have no
      # dates, so they are listed but never counted as recently updated.
      by_section = (entries + discover_tools(site, build)).group_by { |e| e["section"] }
      journals = newest(by_section["journals"])
      education = by_title(by_section["education"])
      policies = by_title(by_section["policies"])
      guides = by_title(by_section["guides"])
      tools = by_title(by_section["tools"])

      link_neighbours(pairs, journals)

      limit = site.config.dig("catalog", "recent_count") || 8
      site.data["catalog"] = {
        "counts" => {
          "journals" => journals.size, "education" => education.size, "guides" => guides.size,
          "tools" => tools.size, "policies" => policies.size
        },
        "recent" => entries.select { |e| e["ts"].positive? }
                           .sort_by { |e| [-e["ts"], e["title"].downcase] }.first(limit),
        "landing" => {
          "journals" => blocks([[nil, "journals", "journals", journals]]),
          "education" => blocks([[nil, "education", "education", education]]),
          "guides" => blocks([[nil, "guides", "guides", guides]]),
          "tools" => blocks([[nil, "tools", "tools", tools]]),
          "policies" => blocks([[nil, "policies", "policies", policies]])
        }
      }

      add_search_page(site, build)
    end

    private

    def prepare_dates(page)
      where = page.relative_path
      data = page.data
      { "created" => data["created"], "updated" => data["updated"] }.each do |field, value|
        stamp = Chalwk.stamp(@site, value, where, field)
        next unless stamp

        data["#{field}_iso"] = stamp.iso
        data["#{field}_display"] = stamp.display
        data["#{field}_date"] = stamp.date_display
        data["#{field}_ts"] = stamp.time.to_i
      end
    end

    # Markdown entries live in a content folder. Tool pages (see Chalwk.tool_page?)
    # can sit anywhere. Both are filed under the section whose folder they are in.
    def placement(page)
      rel = page.relative_path
      if MARKDOWN_EXTS.include?(page.ext)
        parts = rel.split("/")
        return unless parts.size > 1 && CONTENT_DIRS.include?(parts.first)
        return if File.basename(rel, ".*") == "index"

        [parts.first, parts[1...-1]]
      elsif Chalwk.tool_page?(page)
        Chalwk.tool_placement(rel)
      end
    end

    def build_entry(page)
      found = placement(page)
      return unless found

      rel = page.relative_path
      section, category = found
      tool = Chalwk.tool_page?(page)
      data = page.data
      # A tool's dates are optional: a utility has no reason to show them.
      required = tool ? %w[title description permalink] : %w[title description created updated permalink]
      missing = required.select { |k| data[k].to_s.strip.empty? }
      Jekyll.logger.warn("Front matter:", "#{rel} is missing #{missing.join(', ')}") unless missing.empty?

      data["title"] = Chalwk.humanize(File.basename(rel, ".*")) if data["title"].to_s.strip.empty?
      data["description"] = data["description"].to_s
      # Set before anything reads page.url, which Jekyll memoizes.
      data["permalink"] = Chalwk.default_permalink(rel) if data["permalink"].to_s.strip.empty?
      # Tool pages are plain HTML and JavaScript, where {{ and {% are common.
      data["render_with_liquid"] = false if tool && data["render_with_liquid"] != true

      category_path = category.join("/")
      category_title = category.map { |c| Chalwk.humanize(c) }.join(" / ")
      section_title = @titles.fetch(section, Chalwk.humanize(section))
      key = section == "health" ? "notes" : section

      crumbs = [{ "title" => section_title, "url" => @urls[section].to_s }]
      category.each_with_index do |name, i|
        path = category[0..i].join("/")
        crumbs << { "title" => Chalwk.humanize(name),
                    "url" => "#{@urls[section]}##{key}-#{Chalwk.slug(path)}" }
      end

      data.merge!(
        "section" => section, "section_title" => section_title,
        "category_path" => category_path, "category_title" => category_title,
        "crumbs" => crumbs, "indexed" => true
      )

      {
        "title" => data["title"].to_s,
        "description" => data["description"],
        "url" => page.url,
        "section" => section,
        "section_title" => section_title,
        "category_path" => category_path,
        "category_title" => category_title,
        "created_iso" => data["created_iso"], "created_date" => data["created_date"],
        "updated_iso" => data["updated_iso"], "updated_date" => data["updated_date"],
        "created_ts" => data["created_ts"] || 0,
        "ts" => data["updated_ts"] || data["created_ts"] || 0
      }
    end

    def newest(list)
      Array(list).sort_by { |e| [-e["created_ts"], e["title"].downcase] }
    end

    def by_title(list)
      Array(list).sort_by { |e| e["title"].downcase }
    end

    def link_neighbours(pairs, journals)
      pages = pairs.to_h { |page, entry| [entry["url"], page] }
      slim = ->(e) { { "title" => e["title"], "url" => e["url"] } }
      journals.each_with_index do |entry, i|
        page = pages[entry["url"]]
        next unless page

        page.data["newer"] = slim.call(journals[i - 1]) if i.positive?
        page.data["older"] = slim.call(journals[i + 1]) if journals[i + 1]
      end
    end

    # spec: [[block title or nil, id prefix, section id, entries], ...]
    # Each block is the root of a folder tree: { title, folders, entries, count }.
    def blocks(spec)
      spec.reject { |_, _, _, list| list.empty? }
          .map { |title, key, section, list| tree(list, key, section).merge("title" => title) }
    end

    # Nests entries by their folder path. A folder's id is the prefix plus the slug
    # of its full path, which is what the breadcrumb links point at. Entries keep
    # the order they arrive in, folders sort by name.
    def tree(list, key, section)
      root = { "folders" => [], "entries" => [], "count" => list.size }
      folders = {}
      list.each do |entry|
        parent = root
        names = entry["category_path"].split("/")
        names.each_with_index do |name, i|
          path = names[0..i].join("/")
          folders[path] ||= begin
            folder = { "id" => "#{key}-#{Chalwk.slug(path)}", "title" => Chalwk.humanize(name),
                       "section" => section, "folders" => [], "entries" => [], "count" => 0 }
            parent["folders"] << folder
            folder
          end
          parent = folders[path]
          parent["count"] += 1
        end
        parent["entries"] << entry
      end
      sort_folders(root)
      root
    end

    def sort_folders(node)
      node["folders"].sort_by! { |f| f["title"].downcase }
      node["folders"].each { |f| sort_folders(f) }
    end

    # Standalone tools carry no front matter, which is why Jekyll copies them as
    # static files and why they can be found here. Their title and description
    # come from the HTML itself. Tool pages that use a layout have front matter, so
    # they are found as pages instead (see build_entry).
    def discover_tools(site, build)
      site.static_files.filter_map do |file|
        rel = file.relative_path.sub(%r{\A/+}, "")
        next unless File.extname(rel).casecmp(".html").zero?

        found = Chalwk.tool_placement(rel)
        next unless found

        section, folders = found
        section_title = @titles.fetch(section, Chalwk.humanize(section))
        head = File.read(file.path, 65_536, encoding: "UTF-8").scrub
        title = head[%r{<title[^>]*>(.*?)</title>}mi, 1]
        meta = head[/<meta\b[^>]*\bname=["']description["'][^>]*>/i]
        description = meta && meta[/\bcontent=(["'])(.*?)\1/m, 2]
        entry = {
          "title" => CGI.unescapeHTML(title.to_s).strip.then { |t| t.empty? ? Chalwk.humanize(File.basename(rel, ".*")) : t },
          "description" => CGI.unescapeHTML(description.to_s).strip,
          "url" => file.url,
          "section" => section,
          "section_title" => section_title,
          "category_path" => folders.join("/"),
          "category_title" => folders.map { |f| Chalwk.humanize(f) }.join(" / "),
          "created_ts" => 0,
          "ts" => 0
        }
        build.search_docs << { "t" => entry["title"], "d" => entry["description"], "u" => build.baseurl + entry["url"],
                               "s" => section_title, "i" => section, "c" => entry["category_title"],
                               "m" => "", "h" => "", "b" => "" }
        entry
      end
    end

    # The body is filled in at :site, :post_render, once every page has been
    # converted. layout none and no Liquid keep Jekyll from touching it.
    def add_search_page(site, build)
      page = Jekyll::PageWithoutAFile.new(site, site.source, "assets", "search-index.json")
      page.content = ""
      page.data.merge!("layout" => "none", "permalink" => "/assets/search-index.json",
                       "render_with_liquid" => false)
      site.pages << page
      build.search_page = page
    end
  end
end

Liquid::Template.register_filter(Chalwk::Filters)

# post_convert runs after Markdown becomes HTML and before the layout is applied,
# so only the content is rewritten, never the theme markup.
Jekyll::Hooks.register :pages, :post_convert do |page|
  next unless Chalwk.build

  html = page.content
  # Bare URLs are linked first so Links.rewrite sees them as ordinary absolute hrefs.
  html = Chalwk::Autolink.rewrite(html) if Chalwk::MARKDOWN_EXTS.include?(page.ext)
  page.content = Chalwk::Links.rewrite(page, html)
  Chalwk::Search.collect(page) if page.data["indexed"]
end

Jekyll::Hooks.register :site, :post_render do |_site|
  Chalwk::Search.emit
end