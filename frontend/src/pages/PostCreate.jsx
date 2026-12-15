import { useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import PostForm from "../components/posts/PostForm";
import { api } from "../api/client";

// CREATE
export default function PostCreate() {
  const navigate = useNavigate();

  async function handleSubmit(post) {
    await api.createPost(post);
    navigate("/posts");
  }

  return (
    <Container className="max-w-xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold text-paper-100">Share a frame</h1>
      <p className="mt-2 mb-6 text-paper-300">Add a photo or film to the community.</p>
      <Card>
        <PostForm submitLabel="Publish" onSubmit={handleSubmit} onCancel={() => navigate("/posts")} />
      </Card>
    </Container>
  );
}
