import { Navigate, useParams } from "react-router-dom";
import { CATEGORY_LIST } from "../../categories/registry";
import { HomeFeed } from "../Home/Home";

export default function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = CATEGORY_LIST.find((entry) => entry.id === categoryId);

  if (!category) return <Navigate to="/" replace />;

  return <HomeFeed categoryId={category.id} />;
}
