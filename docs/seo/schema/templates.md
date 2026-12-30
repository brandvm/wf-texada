# Schema on the CMS templates

Lives in each template's page settings › custom code › head, written
through the API. `{Field}` is a CMS field ("+ Add field" in the Designer).
The same block sets `og:image` and `twitter:image` to `{Cover Image}`.

**Meta Title and Meta Description must stay on one line, without `"` or `'`
(use “ ” ’):** Webflow inserts the raw value, and either one breaks the
schema of that page. Check every CMS page with `pnpm wf:seo` after a change.

## Blog Posts

Authors › Schema Type is `Person` or `Organization`; a new author needs it filled.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": "https://texadasoftware.com/blog/{Slug}#article",
      "mainEntityOfPage": "https://texadasoftware.com/blog/{Slug}",
      "headline": "{Meta Title}",
      "description": "{Meta Description}",
      "image": "{Cover Image}",
      "datePublished": "{Date Published}",
      "dateModified": "{Date Updated}",
      "author": {
        "@type": "{Author › Schema Type}",
        "name": "{Author › Name}"
      },
      "publisher": {
        "@type": "Organization",
        "@id": "https://texadasoftware.com/#organization",
        "name": "Texada Software"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://texadasoftware.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Blog",
          "item": "https://texadasoftware.com/blog"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "{Meta Title}"
        }
      ]
    }
  ]
}
```

## News

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NewsArticle",
      "@id": "https://texadasoftware.com/news/{Slug}#article",
      "mainEntityOfPage": "https://texadasoftware.com/news/{Slug}",
      "headline": "{Meta Title}",
      "description": "{Meta Description}",
      "image": "{Cover Image}",
      "datePublished": "{Date Published}",
      "dateModified": "{Date Updated}",
      "publisher": {
        "@type": "Organization",
        "@id": "https://texadasoftware.com/#organization",
        "name": "Texada Software"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://texadasoftware.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "News",
          "item": "https://texadasoftware.com/news"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "{Meta Title}"
        }
      ]
    }
  ]
}
```

## Case Studies

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": "https://texadasoftware.com/case-studies/{Slug}#article",
      "mainEntityOfPage": "https://texadasoftware.com/case-studies/{Slug}",
      "headline": "{Meta Title}",
      "description": "{Meta Description}",
      "image": "{Cover Image}",
      "datePublished": "{Date Published}",
      "dateModified": "{Date Updated}",
      "publisher": {
        "@type": "Organization",
        "@id": "https://texadasoftware.com/#organization",
        "name": "Texada Software"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://texadasoftware.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Case Studies",
          "item": "https://texadasoftware.com/case-studies"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "{Meta Title}"
        }
      ]
    }
  ]
}
```

## Webinars, eBooks, White Papers, Infographics

Breadcrumb only. Webinars sit under Webinars (`/webinars`), the other three under Resources (`/resources`).

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://texadasoftware.com/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Resources",
      "item": "https://texadasoftware.com/resources"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "{Meta Title}"
    }
  ]
}
```
