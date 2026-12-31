import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";

// react-markdown tidak menjalankan HTML mentah, jadi aman untuk teks isian
export default function IsiTeks({ teks }) {
  return (
    <div className="space-y-4 break-words leading-relaxed [&_a]:text-merah [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-merah [&_blockquote]:pl-4 [&_h2]:text-2xl [&_h2]:font-extrabold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6">
      <Markdown remarkPlugins={[remarkBreaks]} disallowedElements={["img"]}>{teks}</Markdown>
    </div>
  );
}
