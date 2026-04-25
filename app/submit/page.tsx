"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import Auth from "@/components/Auth"; // Login modal import korun
import {
  Loader2,
  UploadCloud,
  FileText,
  User as UserIcon,
  BookOpen,
} from "lucide-react";

export default function SubmitPaper() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false); // Modal state

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setIsAuthOpen(true);
      Swal.fire({
        title: "Login Required",
        text: "Please login to submit your manuscript.",
        icon: "info",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    if (!pdfFile) {
      return Swal.fire("Error", "Please upload a PDF file", "error");
    }
    if (
      pdfFile.type !== "application/pdf" &&
      !pdfFile.name.toLowerCase().endsWith(".pdf")
    ) {
      return Swal.fire("Error", "Only PDF files are allowed", "error");
    }

    if (pdfFile.size > 5 * 1024 * 1024) {
      return Swal.fire("Error", "Max file size is 5MB", "error");
    }

    setIsSubmitting(true);

    try {
      // ২. PDF Upload
      const fileName = `${Date.now()}-${pdfFile.name.replace(/\s/g, "_")}`;
      const { error: fileError } = await supabase.storage
        .from("article-pdfs")
        .upload(fileName, pdfFile);

      if (fileError) throw fileError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("article-pdfs").getPublicUrl(fileName);

      // ৩. Database Insert
      const { error: dbError } = await supabase.from("articles").insert([
        {
          title,
          author,
          content,
          pdf_url: publicUrl,
          user_id: user.id,
          views: 0,
          downloads: 0,
        },
      ]);

      if (dbError) throw dbError;

      Swal.fire("Success!", "Paper submitted successfully.", "success");
      router.push("/archive");
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-6">
      {/* Login Modal */}
      <Auth isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <div className="max-w-2xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-10 rounded-[2rem] shadow-sm space-y-6"
        >
          <h1 className="text-2xl font-bold mb-6">Submit Manuscript</h1>

          <input
            className="w-full h-14 px-6 bg-gray-50 border rounded-xl outline-none focus:border-blue-500"
            placeholder="Paper Title"
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <input
            className="w-full h-14 px-6 bg-gray-50 border rounded-xl outline-none focus:border-blue-500"
            placeholder="Author Name"
            onChange={(e) => setAuthor(e.target.value)}
            required
          />

          <textarea
            className="w-full p-6 bg-gray-50 border rounded-xl outline-none focus:border-blue-500 min-h-[150px]"
            placeholder="Abstract"
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center bg-gray-50 hover:bg-white transition-all">
            <label className="cursor-pointer flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                <UploadCloud size={28} />
              </div>

              <p className="text-sm font-medium text-gray-700">
                {pdfFile ? pdfFile.name : "Click to upload PDF"}
              </p>

              <p className="text-xs text-gray-400">PDF only • Max 5MB</p>

              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>

            {/* Selected file preview */}
            {pdfFile && (
              <div className="mt-4 flex items-center justify-between bg-white border rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <FileText size={16} />
                  {pdfFile.name}
                </div>

                <button
                  type="button"
                  onClick={() => setPdfFile(null)}
                  className="text-red-500 text-xs font-bold hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <button
            disabled={isSubmitting}
            className="w-full h-14 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin mx-auto" />
            ) : (
              "Submit Paper"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
