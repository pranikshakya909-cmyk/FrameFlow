import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import PostForm from "../components/posts/PostForm";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { canEditPost } from "../utils/roles";

// UPDATE
export default function PostEdit() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getPost(id)
      .then((data) => setPost(data.post))
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleSubmit(values) {
    await api.updatePost(id, values);
    navigate("/posts");
  }

  if (error) {
    return (
      <Container className="max-w-xl py-16">
        <Alert type="error">{error}</Alert>
        <div className="mt-6">
          <Button to="/posts" variant="outline">
            Back to frames
          </Button>
        </div>
      </Container>
    );
  }
  if (!post) return <Spinner />;

  if (!canEditPost(user, post)) {
    return (
      <Container className="max-w-xl py-16">
        <Alert type="error">You can only edit your own posts.</Alert>
        <div className="mt-6">
          <Button to="/posts" variant="outline">
            Back to frames
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="max-w-xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold text-paper-100">Edit frame</h1>
      <p className="mt-2 mb-6 text-paper-300">Posted by {post.author_name}</p>
      <Card>
        <PostForm
          initial={post}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          onCancel={() => navigate("/posts")}
        />
      </Card>
    </Container>
  );
}
