import React, { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Search, Check, Link2 } from 'lucide-react';
import { BLOG_POSTS } from '../data/siteContent';
import { BlogPost } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { useRouter } from '../context/RouterContext';

type BlogFilter = 'All' | BlogPost['category'];

const BLOG_CATEGORIES: BlogFilter[] = ['All', 'Brew Guides', 'Origins', 'Café Culture', 'Recipes'];

export const BlogPage: React.FC = () => {
  const { navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<BlogFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const featuredPost = useMemo(() => BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0], []);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      const matchesCat = selectedCategory === 'All' || post.category === selectedCategory;
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopyShare = (post: BlogPost) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/blog?article=${post.slug}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedId(post.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  if (activePost) {
    const relatedPosts = BLOG_POSTS.filter((p) => p.id !== activePost.id).slice(0, 3);

    return (
      <div className="bg-[#FAF7F2] py-12 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => {
              setActivePost(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A2E1F] hover:text-[#B86B35] mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </button>

          <article>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A6B63] mb-3">
              <span className="font-semibold text-[#B86B35]">{activePost.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
            </div>

            <h1
              className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] leading-tight tracking-tight mb-5"
              style={{ textWrap: 'balance' }}
            >
              {activePost.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#EAE0D3]">
              <div className="text-sm text-[#5E524D]">
                By <strong className="text-[#2C1810]">{activePost.author}</strong> ·{' '}
                <span>{activePost.authorRole}</span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyShare(activePost)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D9C8B5] bg-white hover:bg-[#F5EFE6] text-xs font-semibold text-[#4A2E1F] transition-colors whitespace-nowrap"
              >
                {copiedId === activePost.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-3xl overflow-hidden border border-[#E5D8C7] shadow-md aspect-16/10 mb-8 bg-[#EDE4D8]">
              <ResilientImage
                src={activePost.image}
                alt={activePost.title}
                fallbackLabel={activePost.title}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>

            {activePost.brewSpecs && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#F5EFE6] border border-[#E5D8C7] mb-8">
                {activePost.brewSpecs.map((spec) => (
                  <div key={spec.label}>
                    <div className="text-xs text-[#7A6B63]">{spec.label}</div>
                    <div className="font-display font-bold text-base text-[#2C1810] tabular-nums mt-0.5">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="max-w-[68ch] space-y-5 text-base sm:text-lg text-[#433732] leading-relaxed">
              {activePost.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[#EAE0D3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-sm text-[#6B5E57]">
                Want to taste the beans featured in this article?
              </p>
              <button
                type="button"
                onClick={() => navigate('menu')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Shop Whole Beans & Drinks</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Related Articles */}
          <section className="mt-16 pt-12 border-t border-[#EAE0D3]">
            <h2 className="font-display font-bold text-2xl text-[#2C1810] mb-6">
              Continue Reading
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => {
                    setActivePost(post);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left group bg-white rounded-2xl overflow-hidden border border-[#EAE0D3] hover:shadow-md transition-all"
                >
                  <div className="aspect-4/3 overflow-hidden bg-[#EDE4D8]">
                    <ResilientImage
                      src={post.image}
                      alt={post.title}
                      fallbackLabel={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] text-[#7A6B63] mb-1">
                      {post.category} · {post.readTime}
                    </p>
                    <h3 className="font-display font-bold text-sm text-[#2C1810] group-hover:text-[#B86B35] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  const showFeatured =
    selectedCategory === 'All' && !searchQuery.trim() && featuredPost;

  return (
    <div className="bg-[#FAF7F2]">
      {/* Page Header */}
      <section className="border-b border-[#EAE0D3] bg-[#F5EFE6]/70 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-3">
              Blog · Coffee Journal
            </p>
            <h1
              className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#2C1810] leading-[1.08] tracking-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              Brew Guides, Origins & Notes from the Bar
            </h1>
            <p className="text-base sm:text-lg text-[#6B5E57] leading-relaxed">
              Practical home brewing recipes, stories from our roasting drum, and reflections on building a calm neighborhood coffee shop.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Featured Article */}
          {showFeatured && (
            <button
              type="button"
              onClick={() => {
                setActivePost(featuredPost);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left bg-white rounded-3xl overflow-hidden border border-[#E6DACB] shadow-sm hover:shadow-lg transition-all grid grid-cols-1 lg:grid-cols-12 items-stretch group"
            >
              <div className="lg:col-span-6 overflow-hidden bg-[#EDE4D8] min-h-[260px]">
                <ResilientImage
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  fallbackLabel={featuredPost.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="eager"
                />
              </div>
              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
                <p className="text-xs text-[#7A6B63] mb-2">
                  Featured · <span className="text-[#B86B35] font-semibold">{featuredPost.category}</span> ·{' '}
                  {featuredPost.publishedAt} · {featuredPost.readTime}
                </p>
                <h2
                  className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1810] group-hover:text-[#B86B35] transition-colors mb-3 leading-snug"
                  style={{ textWrap: 'balance' }}
                >
                  {featuredPost.title}
                </h2>
                <p className="text-sm sm:text-base text-[#6B5E57] leading-relaxed mb-6">
                  {featuredPost.excerpt}
                </p>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A2E1F]">
                  <span>Read Full Article</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>
          )}

          {/* Filter & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EAE0D3]">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {BLOG_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#4A2E1F] text-white'
                      : 'bg-[#F1E9DF] text-[#5E524D] hover:bg-[#E7DAC9] hover:text-[#2C1810]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative md:w-64">
              <Search className="w-4 h-4 text-[#8A7970] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
              />
            </div>
          </div>

          {/* Articles Grid */}
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 px-6 bg-white rounded-2xl border border-[#EAE0D3]">
              <h2 className="font-display font-bold text-xl text-[#2C1810] mb-2">
                No articles found
              </h2>
              <p className="text-sm text-[#7A6B63] mb-5">
                Try clearing your search or choosing another topic.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-6 py-2.5 rounded-full bg-[#4A2E1F] text-white text-sm font-semibold"
              >
                Show All Articles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => {
                    setActivePost(post);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="bg-white rounded-2xl overflow-hidden border border-[#E9DFD3] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer group"
                >
                  <div className="aspect-4/3 overflow-hidden bg-[#EDE4D8]">
                    <ResilientImage
                      src={post.image}
                      alt={post.title}
                      fallbackLabel={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#7A6B63] mb-2">
                        <span className="font-semibold text-[#B86B35]">{post.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{post.publishedAt}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{post.readTime}</span>
                      </p>
                      <h3 className="font-display font-bold text-lg text-[#2C1810] group-hover:text-[#B86B35] transition-colors mb-2 leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-sm text-[#6B5E57] leading-relaxed line-clamp-3 mb-5">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#F3ECE3] flex items-center justify-between text-xs">
                      <span className="text-[#5E524D] font-medium">{post.author}</span>
                      <span className="font-semibold text-[#4A2E1F] inline-flex items-center gap-1">
                        Read <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
