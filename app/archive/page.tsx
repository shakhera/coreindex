"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  FileText,
  Download,
  Search,
  Loader2,
  Calendar,
  User,
} from "lucide-react";
import Swal from "sweetalert2";

interface Article {
  id: number;
  title: string;
  author: string;
  content: string;
  pdf_url: string;
  downloads: number;
  created_at: string;
}

export default function Archive() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // ১. ডাটা ফেচ করা
  useEffect(() => {
    fetchArticles();
  }, []);

  async function fetchArticles() {
    setLoading(true);
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching:", error);
    } else {
      setArticles(data || []);
    }
    setLoading(false);
  }

  // ২. ডাউনলোড এবং কাউন্টার আপডেট হ্যান্ডলার
  const handleDownload = async (
    id: number,
    url: string,
    currentDownloads: number,
  ) => {
    try {
      // উইন্ডোতে পিডিএফ ওপেন বা ডাউনলোড
      window.open(url, "_blank");

      // ডাটাবেসে ডাউনলোড সংখ্যা ১ বাড়ানো
      const { error } = await supabase
        .from("articles")
        .update({ downloads: (currentDownloads || 0) + 1 })
        .eq("id", id);

      if (error) throw error;

      // লোকাল স্টেট আপডেট করা (পেজ রিফ্রেশ ছাড়াই সংখ্যা বাড়বে)
      setArticles((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, downloads: (item.downloads || 0) + 1 }
            : item,
        ),
      );
    } catch (err) {
      console.error("Download update failed", err);
    }
  };

  // ৩. ফিল্টারিং (সার্চ লজিক)
  const filteredArticles = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.author.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-[#FDFDFD] py-20 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <h1 className="text-5xl font-serif font-bold text-gray-900">
              Research Archive
            </h1>
            <p className="text-gray-500 mt-3 text-lg font-medium">
              Explore the latest manuscripts in modern science.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search title or author..."
              className="w-full h-12 pl-12 pr-6 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-600/10 outline-none transition-all"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
            <p className="text-gray-400 font-medium">Loading manuscripts...</p>
          </div>
        ) : filteredArticles.length > 0 ? (
          <div className="grid gap-6">
            {filteredArticles.map((article) => (
              <div
                key={article.id}
                className="group bg-white p-8 rounded-[2.5rem] border border-gray-50 shadow-[0_10px_40px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full">
                        Peer Reviewed
                      </span>
                      <span className="flex items-center gap-1 text-gray-400 text-xs">
                        <Calendar size={12} />
                        {new Date(article.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h2 className="text-2xl font-serif font-bold text-gray-900 group-hover:text-blue-600 transition-colors cursor-pointer">
                      {article.title}
                    </h2>

                    <div className="flex items-center gap-2 text-gray-600 font-semibold italic text-sm">
                      <User size={14} className="text-gray-400" />
                      {article.author}
                    </div>

                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
                      {article.content}
                    </p>
                  </div>

                  <div className="flex flex-row md:flex-col items-center justify-between md:justify-center gap-4 md:border-l md:pl-8 border-gray-100">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">
                        {article.downloads || 0}
                      </p>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                        Downloads
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        handleDownload(
                          article.id,
                          article.pdf_url,
                          article.downloads,
                        )
                      }
                      className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-gray-200"
                    >
                      <Download size={16} />
                      PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500 font-medium">
              No manuscripts found matching your search.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
