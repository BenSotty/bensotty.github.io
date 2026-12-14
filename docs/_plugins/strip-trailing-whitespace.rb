# Liquid tags ({% if %}, {% include %}…) leave lines that end with spaces in the
# generated HTML. This removes them from every page, after rendering.
Jekyll::Hooks.register [:pages, :documents], :post_render do |item|
  next unless item.output_ext == '.html'

  item.output = item.output.gsub(/[ \t]+$/, '')
end
