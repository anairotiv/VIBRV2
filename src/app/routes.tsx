import { createBrowserRouter } from "react-router";
import { Splash } from "./screens/Splash";
import { Home } from "./screens/Home";
import { MoodSelection } from "./screens/MoodSelection";
import { AIPlaylist } from "./screens/AIPlaylist";
import { NowPlaying } from "./screens/NowPlaying";
import { Search } from "./screens/Search";
import { Playlists } from "./screens/Playlists";
import { Profile } from "./screens/Profile";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Splash,
  },
  {
    path: "/home",
    Component: Home,
  },
  {
    path: "/mood",
    Component: MoodSelection,
  },
  {
    path: "/playlist/:id",
    Component: AIPlaylist,
  },
  {
    path: "/now-playing",
    Component: NowPlaying,
  },
  {
    path: "/search",
    Component: Search,
  },
  {
    path: "/playlists",
    Component: Playlists,
  },
  {
    path: "/profile",
    Component: Profile,
  },
]);
