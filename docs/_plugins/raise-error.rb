# Liquid filter that stops the build with a message, for a mistake in a page:
# {{ "Unknown exercise: " | append: key | raise_error }}
module Jekyll
  module RaiseErrorFilter
    def raise_error(message)
      raise ArgumentError, message
    end
  end
end

Liquid::Template.register_filter(Jekyll::RaiseErrorFilter)
