// src/pages/ProfilePage.jsx
import { useState, useEffect } from "react";
import userService, {
  getUserProfile,
  updateAvatar,
  updateUsername,
} from "../services/userService";
import { useFavorites, useToggleFavorite } from "../hooks/useFavorites";

export default function ProfilePage({ onRecipeClick }) {
  const [profile, setProfile] = useState(getUserProfile());
  const [editingName, setEditingName] = useState(profile.username || "");
  const { favorites, loading: favLoading, error: favError, refetch } =
    useFavorites();
  const { toggleFavorite, loading: toggleLoading } = useToggleFavorite();

  useEffect(() => {
    setProfile(getUserProfile());
    setEditingName(getUserProfile().username || "");
  }, []);

  const handleAvatarChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result;
        const res = updateAvatar(base64);
        if (res.success) {
          setProfile(res.data);
          alert("Avatar berhasil diperbarui");
        } else {
          alert("Gagal memperbarui avatar: " + (res.message || ""));
        }
      } catch (err) {
        alert("Terjadi kesalahan saat mengunggah avatar");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUsernameSave = () => {
    if (!editingName || editingName.trim().length === 0) {
      alert("Username tidak boleh kosong");
      return;
    }
    const res = updateUsername(editingName.trim());
    if (res.success) {
      setProfile(res.data);
      alert("Username berhasil diperbarui");
    } else {
      alert("Gagal memperbarui username: " + (res.message || ""));
    }
  };

  const handleRemoveFavorite = async (recipeId) => {
    if (!confirm("Hapus dari favorit?")) return;
    const result = await toggleFavorite(recipeId);
    if (result) {
      await refetch();
    } else {
      alert("Gagal menghapus favorit");
    }
  };

  return (
    <div className="p-4 md:p-8 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
          Profile Pengguna
        </h1>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center">
                {profile.avatar ? (
                  // eslint-disable-next-line jsx-a11y/img-redundant-alt
                  <img
                    src={profile.avatar}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-gray-400">No Avatar</span>
                )}
              </div>
              <label className="block mt-2 text-sm text-gray-600">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="mt-2"
                />
              </label>
            </div>

            <div className="flex-1 w-full">
              <label className="block text-sm text-gray-600 mb-1">Username</label>
              <div className="flex gap-2">
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
                <button
                  onClick={handleUsernameSave}
                  className="bg-indigo-600 text-white px-4 py-2 rounded"
                >
                  Simpan
                </button>
              </div>

              {profile.bio ? (
                <p className="text-sm text-gray-600 mt-3">{profile.bio}</p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Favorites</h2>

          {favLoading ? (
            <p className="text-gray-600">Memuat favorit...</p>
          ) : favError ? (
            <p className="text-red-500">Gagal memuat favorit: {favError}</p>
          ) : favorites.length === 0 ? (
            <p className="text-gray-600">Belum ada resep favorit.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favorites.map((fav, idx) => {
                // Normalize possible shapes: string id, {id, title, image...}, {recipe: {...}}
                const id =
                  (typeof fav === "string" || typeof fav === "number")
                    ? String(fav)
                    : fav?.id || fav?.recipe_id || fav?.recipe?.id || String(idx);

                const title =
                  fav?.title || fav?.name || fav?.recipe?.name || `Resep ${id}`;

                const image = fav?.image || fav?.image_url || fav?.recipe?.image_url || null;
                const description = fav?.description || fav?.recipe?.description || "";
                const category = fav?.category || fav?.recipe?.category || null;

                return (
                  <div key={id} className="flex items-center gap-4 border rounded p-3">
                    <div
                      className="w-20 h-20 bg-gray-100 rounded overflow-hidden cursor-pointer"
                      onClick={() => onRecipeClick && onRecipeClick(id, category)}
                    >
                      {image ? (
                        // eslint-disable-next-line jsx-a11y/img-redundant-alt
                        <img src={image} alt="recipe" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-gray-800">{title}</h3>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onRecipeClick && onRecipeClick(id, category)}
                            className="text-indigo-600 text-sm"
                          >
                            Buka
                          </button>
                          <button
                            onClick={() => handleRemoveFavorite(id)}
                            className="text-red-500 text-sm"
                            disabled={toggleLoading}
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                      {description ? (
                        <p className="text-sm text-gray-600 mt-1 truncate">{description}</p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
