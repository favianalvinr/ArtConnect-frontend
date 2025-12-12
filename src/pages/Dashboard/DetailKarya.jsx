import React, { useState, useEffect } from "react";
import { ThumbsUp, Upload, Eye, ArrowLeft } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";

const DetailKarya = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [art, setArt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [liking, setLiking] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Fetch art details
  useEffect(() => {
    const fetchArtDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/api/arts/${id}`);
        setArt(response.data);
        setLikeCount(response.data.ArtLikes?.length || 0);

        // Jika user autentikasi ada, ambil profil untuk cek apakah sudah like
        const token = localStorage.getItem("token");
        if (token) {
          try {
            const me = await api.get("/api/users/me");
            setCurrentUserId(me.data.id);
            const liked = response.data.ArtLikes?.some(
              (l) => l.UserId === me.data.id
            );
            setIsLiked(!!liked);
          } catch (err) {
            // jika gagal ambil profil, abaikan
            console.warn("Gagal ambil profil user:", err);
          }
        }
      } catch (err) {
        console.error("Error fetching art details:", err);
        setError("Gagal memuat detail karya");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchArtDetails();
    }
  }, [id]);

  // Handle like
  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Silakan login terlebih dahulu untuk like karya");
      navigate("/masuk");
      return;
    }

    try {
      setLiking(true);

      if (isLiked) {
        // Unlike
        await api.delete(`/api/arts/${id}/like`);
      } else {
        // Like
        await api.post(`/api/arts/${id}/like`);
      }

      // Refetch art to get authoritative like count and list
      try {
        const refreshed = await api.get(`/api/arts/${id}`);
        setLikeCount(refreshed.data.ArtLikes?.length || 0);
        if (currentUserId) {
          const likedNow = refreshed.data.ArtLikes?.some(
            (l) => l.UserId === currentUserId
          );
          setIsLiked(!!likedNow);
        }
      } catch (err) {
        console.warn("Gagal refresh art setelah like:", err);
      }
    } catch (err) {
      console.error("Error liking art:", err);
      // More detailed error handling
      const errorMsg =
        err.response?.data?.message ||
        "Gagal melakukan like. Silakan coba lagi.";
      alert(errorMsg);
    } finally {
      setLiking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#4F75FF] font-sans text-white flex items-center justify-center">
        <div className="text-lg">Memuat detail karya...</div>
      </div>
    );
  }

  if (error || !art) {
    return (
      <div className="min-h-screen bg-[#4F75FF] font-sans text-white flex flex-col items-center justify-center gap-4">
        <div className="text-lg">{error || "Karya tidak ditemukan"}</div>
        <button
          onClick={() => navigate("/galeri")}
          className="flex items-center gap-2 bg-[#E3FB52] text-black px-6 py-2 rounded-lg font-bold hover:bg-[#d4ec43] transition"
        >
          <ArrowLeft size={18} />
          Kembali ke Galeri
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#4F75FF] font-sans pb-32 text-white">
      {/* Back Button */}
      <div className="container mx-auto px-6 lg:px-24 pt-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white hover:text-[#E3FB52] transition mb-6"
        >
          <ArrowLeft size={20} />
          Kembali
        </button>
      </div>

      {/* Container Utama */}
      <div className="container mx-auto px-6 lg:px-24 max-w-6xl">
        {/* --- 1. HEADER INFO (SENIMAN & ACTION) --- */}
        <div className="flex justify-between items-center mb-6">
          {/* Kiri: Profil Seniman */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/20 bg-gray-300">
              <img
                src={art.user?.avatar || "https://via.placeholder.com/100"}
                alt={art.user?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
              <span className="font-semibold text-lg">
                {art.user?.name || "Unknown"}
              </span>
              <button className="text-white/80 text-sm font-medium hover:text-white transition">
                Ikuti +
              </button>
            </div>
          </div>

          {/* Kanan: Tombol Like & Share */}
          <div className="flex gap-3">
            <button
              onClick={handleLike}
              disabled={liking}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition ${
                isLiked
                  ? "bg-[#E3FB52] border-[#E3FB52]"
                  : "border-white hover:bg-white/10"
              }`}
            >
              <ThumbsUp
                size={18}
                className={isLiked ? "text-black fill-current" : "text-white"}
              />
            </button>
            <button className="w-10 h-10 rounded-full border border-white flex items-center justify-center hover:bg-white/10 transition">
              <Upload size={18} className="text-white" />
            </button>
          </div>
        </div>

        {/* --- 2. GAMBAR UTAMA BESAR --- */}
        <div className="w-full aspect-[16/9] rounded-[20px] overflow-hidden mb-10 shadow-2xl bg-gray-800">
          <img
            src={art.imageUrl}
            alt={art.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* --- 3. JUDUL & DESKRIPSI --- */}
        <div className="mb-16">
          <h1 className="text-4xl font-bold mb-6">{art.title}</h1>
          <div className="space-y-4 text-white/90 text-lg leading-relaxed">
            <p>{art.description || "Tidak ada deskripsi"}</p>
          </div>
        </div>

        {/* --- 4. FOOTER ARTIST (STATS) --- */}
        <div className="relative flex items-center justify-center mt-12">
          {/* Garis Horizontal */}
          <div className="absolute w-full h-[1px] bg-white/30 top-1/2 -translate-y-1/2 z-0"></div>

          {/* Profil Tengah */}
          <div className="relative z-10 bg-[#4F75FF] px-10 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/20 mb-3 bg-gray-300">
              <img
                src={art.user?.avatar || "https://via.placeholder.com/100"}
                alt={art.user?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="text-xl font-bold mb-2">
              {art.user?.name || "Unknown Artist"}
            </h3>

            <div className="flex items-center gap-6 text-sm text-white">
              {/* LIKE: Dynamic Count */}
              <div className="flex items-center gap-1.5">
                <ThumbsUp size={18} className="fill-white text-white" />
                <span className="font-medium">{likeCount}</span>
              </div>

              {/* VIEW: View Count */}
              <div className="flex items-center gap-1.5">
                <Eye size={18} className="text-white" />
                <span className="font-medium">{art.viewCount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailKarya;
