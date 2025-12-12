import React, { useState, useEffect } from "react";
import { Search, ThumbsUp, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";

const Galeri = () => {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const categories = [
    "Semua",
    "Ilustrasi",
    "Fotografi",
    "Karya 3D",
    "UI/UX",
    "Desain Produk",
    "Fantasi",
    "Animasi",
  ];

  // Fetch artworks from backend
  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(() => {}, 0);
    const fetchArts = async () => {
      try {
        setLoading(true);
        const response = await api.get("/api/arts", {
          params: { q: searchTerm },
        });
        // Transform data to match gallery format
        // If user logged in, get current user id to determine which items are liked
        let currentUserId = null;
        const token = localStorage.getItem("token");
        if (token) {
          try {
            const me = await api.get("/api/users/me");
            currentUserId = me.data.id;
          } catch (err) {
            console.warn("Gagal ambil profil user:", err);
          }
        }

        // Transform data to match gallery format and include isLiked
        const transformedData = response.data.map((art) => {
          const likesArr = art.ArtLikes || [];
          return {
            id: art.id,
            title: art.title,
            artist: art.user?.name || "Unknown Artist",
            likes: likesArr.length || 0,
            isLiked: currentUserId
              ? likesArr.some((l) => l.UserId === currentUserId)
              : false,
            views: art.viewCount || 0,
            img: art.imageUrl,
            category: art.category || "Ilustrasi",
          };
        });
        setGalleryItems(transformedData);
      } catch (err) {
        console.error("Error fetching arts:", err);
        setError("Gagal memuat galeri");
        setGalleryItems([]);
      } finally {
        setLoading(false);
      }
    };

    // debounce
    const debounce = setTimeout(() => {
      if (isMounted) fetchArts();
    }, 350);

    return () => {
      isMounted = false;
      clearTimeout(debounce);
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // Filter gallery items based on category
  const filteredItems =
    activeCategory === "Semua"
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeCategory);

  // Fungsi saat kartu diklik
  const handleCardClick = (id) => {
    navigate(`/detail-karya/${id}`);
  };

  // Handle like click pada kartu (stop propagation supaya tidak navigasi ke detail)
  const handleLikeClick = async (e, itemId) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Silakan login terlebih dahulu untuk like karya");
      return;
    }

    // Temukan item
    const item = galleryItems.find((i) => i.id === itemId);
    if (!item) return;

    try {
      if (item.isLiked) {
        await api.delete(`/api/arts/${itemId}/like`);
        // Update UI
        setGalleryItems((prev) =>
          prev.map((i) =>
            i.id === itemId
              ? { ...i, isLiked: false, likes: Math.max(0, i.likes - 1) }
              : i
          )
        );
      } else {
        await api.post(`/api/arts/${itemId}/like`);
        setGalleryItems((prev) =>
          prev.map((i) =>
            i.id === itemId ? { ...i, isLiked: true, likes: i.likes + 1 } : i
          )
        );
      }
    } catch (err) {
      console.error("Gagal like/unlike:", err);
      alert(err.response?.data?.message || "Gagal melakukan like.");
    }
  };

  return (
    <div className="min-h-screen bg-[#4F75FF] font-sans pb-20">
      {/* NAVBAR SUDAH DIHAPUS DARI SINI (Ada di App.js) */}

      <div className="container mx-auto px-6 lg:px-16 pt-10">
        {/* --- 1. SEARCH BAR --- */}
        <div className="flex justify-center mb-10">
          <div className="relative w-full max-w-3xl">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Telusuri desain yang Anda suka?"
              className="w-full py-4 pl-6 pr-12 rounded-lg text-gray-700 bg-white focus:outline-none shadow-md text-lg placeholder:text-gray-400"
            />
            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={24} />
            </div>
          </div>
        </div>

        {/* --- 2. FILTER KATEGORI --- */}
        <div className="flex flex-nowrap justify-start lg:justify-center gap-4 mb-16 overflow-x-auto pb-4 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-8 py-2.5 rounded-lg font-bold text-base transition-all border-2 whitespace-nowrap ${
                activeCategory === cat
                  ? "bg-[#E3FB52] text-black border-[#E3FB52]"
                  : "bg-transparent text-[#E3FB52] border-[#E3FB52] hover:bg-[#E3FB52]/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* --- 3. LOADING STATE --- */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">Memuat galeri...</div>
          </div>
        )}

        {/* --- 4. ERROR STATE --- */}
        {error && (
          <div className="flex justify-center items-center py-20">
            <div className="text-red-400 text-lg">{error}</div>
          </div>
        )}

        {/* --- 5. GRID GALERI --- */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group cursor-pointer"
                onClick={() => handleCardClick(item.id)}
              >
                {/* Gambar */}
                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden mb-3 bg-gray-300">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>

                {/* Info Karya */}
                <div className="flex justify-between items-start">
                  {/* Kiri: Judul & Artist */}
                  <div>
                    <h3 className="text-white text-xl font-bold leading-tight mb-1">
                      {item.title}
                    </h3>
                    <p className="text-white/80 text-sm">{item.artist}</p>
                  </div>

                  {/* Kanan: Stats */}
                  <div className="flex items-center gap-3 pt-1">
                    {/* LIKE: Warna Lime (#E3FB52) */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleLikeClick(e, item.id)}
                        className={`flex items-center gap-1 p-1 rounded-full transition ${
                          item.isLiked
                            ? "bg-[#E3FB52] text-black"
                            : "text-[#E3FB52]"
                        }`}
                      >
                        <ThumbsUp size={18} />
                      </button>
                      <span className="text-gray-200 text-xs font-medium">
                        {item.likes}
                      </span>
                    </div>

                    {/* VIEW: Warna Abu (Gray) */}
                    <div className="flex items-center gap-1">
                      <Eye size={18} className="text-gray-400" />
                      <span className="text-gray-400 text-xs font-medium">
                        {item.views}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- 6. EMPTY STATE --- */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">
              Belum ada karya untuk kategori ini
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Galeri;
