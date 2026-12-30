import Home from "./components/home";
import Privacy from "./components/Privacy";
import RecipeBook from "./components/RecipeBook";
import { Toaster } from "./components/ui/toaster";
import { AuthProvider, RequireAuth, starterRoute, usePath } from "./starter";

function Page() {
  const path = usePath();
  const page = starterRoute(path); // /signup /login /confirm /reset /setup /admin/*
  if (page) return page;
  if (path === "/recipes") return <RequireAuth><RecipeBook /></RequireAuth>;
  if (path === "/privacy") return <Privacy />;
  return <Home />;
}

const App = () => (
  <AuthProvider>
    <Page />
    <Toaster />
  </AuthProvider>
);

export default App;
