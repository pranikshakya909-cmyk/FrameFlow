import { useNavigate, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import FrameForm from "../components/posts/FrameForm";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { canEditPost } from "../utils/roles";

// UPDATE
export default function PostEdit() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useFetch(() => api.getPost(id), `post-${id}`);

  async function handleSubmit(body) {
    await api.updatePost(id, body);
    navigate(`/posts/${id}`);
  }

  if (loading) return <Spinner />;
  const blocked = error || (data && !canEditPost(user, data.post) && "You can only edit your own posts.");
  if (blocked) {
    return (
      <Shell className="max-w-3xl py-16">
        <Alert type="error">{blocked}</Alert>
        <div className="mt-6"><Button to="/posts" variant="outline">Back to frames</Button></div>
      </Shell>
    );
  }

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker={`Posted by ${data.post.author_name}`} title="Edit frame" />
      <div className="mt-10">
        <FrameForm initial={data.post} submitLabel="Save changes" onSubmit={handleSubmit} onCancel={() => navigate(-1)} />
      </div>
    </Shell>
  );
}
