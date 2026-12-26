import { useNavigate, useSearchParams } from "react-router-dom";
import FrameForm from "../components/posts/FrameForm";
import PageHeader from "../components/ui/PageHeader";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";

// CREATE: upload a picture from your computer
export default function PostCreate() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  async function handleSubmit(body) {
    const res = await api.createPost(body);
    navigate(`/posts/${res.post.id}`);
  }

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="New upload" title="Add to portfolio">
        Upload a picture or a video from your computer, choose who can see it and add it to a project.
      </PageHeader>
      <div className="mt-10">
        <FrameForm
          defaultChallenge={params.get("challenge") ?? ""}
          defaultProject={params.get("project") ?? ""}
          submitLabel="Publish"
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
        />
      </div>
    </Shell>
  );
}
