"use client";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  Clock,
  Download,
  Eye,
  FileText,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const [articles, setArticles] = useState<any[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchArticles();
  }, []);

  async function fetchArticles() {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      setArticles(data || []);
      setFilteredArticles(data || []);
    }
    setLoading(false);
  }

  // Search Logic
  useEffect(() => {
    const results = articles.filter(
      (article) =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.author.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setFilteredArticles(results);
  }, [searchTerm, articles]);

  // --- নতুন লজিক: ভিউ এবং ডাউনলোড কাউন্ট আপডেট ---
  const updateStats = async (id: number, field: string, val: number) => {
    // ডাটাবেসে আপডেট পাঠানো
    const { error } = await supabase
      .from("articles")
      .update({ [field]: (val || 0) + 1 })
      .eq("id", id);

    if (error) {
      console.error("Update failed:", error.message);
    } else {
      // সফল হলে UI-তে আপডেট করা
      setFilteredArticles((prev) =>
        prev.map((a) => (a.id === id ? { ...a, [field]: (val || 0) + 1 } : a)),
      );
    }
  };

  // const updateStats = async (
  //   id: number,
  //   type: "views" | "downloads",
  //   currentCount: number,
  // ) => {
  //   const { error } = await supabase
  //     .from("articles")
  //     .update({ [type]: (currentCount || 0) + 1 })
  //     .eq("id", id);

  //   if (!error) {
  //     // লোকাল স্টেট আপডেট যাতে পেজ রিফ্রেশ ছাড়াই সংখ্যা বাড়ে
  //     const updated = filteredArticles.map((art) =>
  //       art.id === id ? { ...art, [type]: (currentCount || 0) + 1 } : art,
  //     );
  //     setFilteredArticles(updated);
  //     setArticles(updated);
  //   }
  // };
  // --- নতুন লজিক: সাইটেশন কপি ---
  const copyCitation = (article: any) => {
    const citation = `${article.author}. (2026). "${article.title}". NexuraIndex Open Access Journal.`;
    navigator.clipboard.writeText(citation);
    alert("Citation copied to clipboard! 📋");
  };
  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = (content || "").split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  };

  return (
    <main className="min-h-screen bg-[#FDFDFD] text-[#1a1a1a]">
      {/* Hero Section with Search Integration */}
      <section className="pt-10 pb-10 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-serif tracking-tighter mb-10">
            The <span className="text-blue-600 italic">Journal</span> of <br />{" "}
            Modern Science.
          </h1>

          <div className="relative max-w-xl rounded-2xl bg-white/70 backdrop-blur-xl border border-white/40 shadow-xl">
            <Search
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              onChange={(e) =>
                setFilteredArticles(
                  articles.filter((a) =>
                    a.title
                      .toLowerCase()
                      .includes(e.target.value.toLowerCase()),
                  ),
                )
              }
              placeholder="Search research database..."
              className="w-full pl-14 pr-6 py-5 rounded-2xl outline-none border border-gray-100 focus:border-blue-500 transition-all text-lg"
            />
          </div>
        </div>
      </section>

      {/* Article Grid */}
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col lg:flex-row gap-16">
        <div className="flex-1 space-y-12">
          {loading ? (
            <p className="animate-pulse text-gray-400">Archiving database...</p>
          ) : (
            filteredArticles.map((article) => (
              <article
                key={article.id}
                className="group border-b border-gray-100 pb-12 last:border-0"
              >
                <div className="flex items-center gap-4 mb-6 text-[11px] font-bold tracking-[0.2em] text-blue-600">
                  <span className="bg-blue-50 px-3 py-1 rounded-full uppercase">
                    {article.category || "Research"}
                  </span>
                  <span className="flex items-center gap-1 text-gray-400">
                    <Clock size={12} /> {getReadingTime(article?.content)} MIN
                    READ
                  </span>
                </div>

                <h2 className="text-3xl font-serif mb-4 group-hover:text-blue-600 transition-colors leading-tight cursor-pointer">
                  {article.title}
                </h2>

                <p className="text-gray-500 line-clamp-2 font-light text-lg mb-8 italic">
                  "{article.content}"
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center text-white text-xs font-bold uppercase">
                      {article.author?.[0]}
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">
                        Investigator
                      </p>
                      <p className="text-sm font-bold text-gray-800">
                        {article.author}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-gray-400">
                    <button
                      onClick={() => {
                        updateStats(article.id, "views", article.views);
                        // router.push(`/article/${article.id}`);
                      }}
                      className="flex items-center gap-2 hover:text-black transition-colors"
                    >
                      <Eye size={18} />{" "}
                      <span className="text-xs font-mono">
                        {article.views || 0}
                      </span>
                    </button>

                    {article.pdf_url && (
                      <a
                        href={article.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          updateStats(
                            article.id,
                            "downloads",
                            article.downloads,
                          )
                        }
                        className="p-3 bg-gray-50 rounded-full hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      >
                        <Download size={18} />
                      </a>
                    )}

                    <button className="p-3 bg-gray-50 rounded-full hover:bg-black hover:text-white transition-all">
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Futuristic Sidebar */}
        <aside className="w-full lg:w-72">
          <div className="sticky top-24 space-y-12">
            <div className="relative p-1 bg-gradient-to-br from-blue-600 to-indigo-900 rounded-[2rem] overflow-hidden group">
              <div className="bg-black p-8 rounded-[1.8rem] relative z-10">
                <h4 className="text-white text-2xl font-serif mb-4 leading-tight">
                  Contribution <br />
                  Portal
                </h4>
                <p className="text-gray-500 text-xs mb-8 uppercase tracking-widest leading-loose">
                  Global submission window is now open for Q3 2026.
                </p>
                <a
                  href="/submit"
                  className="inline-block w-full text-center bg-white text-black py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all shadow-xl"
                >
                  Submit Manuscript
                </a>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-300">
                Trending Disciplines
              </h4>

              <div className="flex flex-wrap gap-2">
                {[
                  "Quantum Computing",
                  "Sustainable Energy",
                  "Neural Networks",
                  "Molecular Biology",
                  "AI",
                  "Bio",
                  "Quantum",
                  "Physics",
                ].map((t) => (
                  <span
                    key={t}
                    className="px-4 py-2 bg-white border border-gray-100 rounded-lg text-xs font-medium cursor-pointer hover:border-blue-600"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
