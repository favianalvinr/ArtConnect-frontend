import React, { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api"; // ✅ Import API Helper

const EditProfile = ({ user, onUpdateProfile }) => {
  const navigate = useNavigate();

  // State Data Profil
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    email: "",
    phone: "",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
  });

  const [originalAvatar, setOriginalAvatar] = useState("");
  const [loading, setLoading] = useState(false);

  // Ambil data terbaru dari backend saat halaman dimuat
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/api/users/me");
        const data = response.data;

        const avatarUrl =
          data.avatar ||
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80";
        setFormData({
          name: data.name || "",
          email: data.email || "",
          address: data.bio || "",
          phone: data.phone || "",
          avatar: avatarUrl,
        });
        setOriginalAvatar(avatarUrl);
      } catch (error) {
        console.error("Gagal ambil data profil:", error);
        alert("Gagal memuat data profil. Silakan refresh halaman.");
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle avatar change (file input)
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran foto terlalu besar. Maksimal 5MB.");
      return;
    }

    // Upload file to backend which will upload to Cloudinary
    const form = new FormData();
    form.append("avatar", file);

    // optimistic UI: optionally show local preview while uploading
    const localUrl = URL.createObjectURL(file);
    setFormData((prev) => ({ ...prev, avatar: localUrl }));

    (async () => {
      try {
        setLoading(true);
        const res = await api.post("/api/users/me/avatar", form);
        const avatarUrl = res.data.avatar || res.data.imageUrl;
        if (avatarUrl) {
          setFormData((prev) => ({ ...prev, avatar: avatarUrl }));
          setOriginalAvatar(avatarUrl);
        }
      } catch (err) {
        console.error("Gagal upload avatar:", err);
        alert("Gagal mengunggah avatar. Coba lagi.");
      } finally {
        setLoading(false);
      }
    })();
  };

  // ✅ LOGIKA UPDATE KE BACKEND
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi nama
    if (!formData.name.trim()) {
      alert("Nama lengkap tidak boleh kosong");
      return;
    }

    try {
      setLoading(true);

      // Siapkan payload
      const payload = {
        name: formData.name.trim(),
        bio: formData.address.trim(),
      };

      // Hanya kirim avatar jika ada perubahan dan dimulai dengan 'data:' (base64 baru)
      if (
        formData.avatar !== originalAvatar &&
        formData.avatar.startsWith("data:")
      ) {
        // Cek ukuran sekali lagi
        if (formData.avatar.length > 5000000) {
          alert(
            "Ukuran foto terlalu besar setelah encoding. Silakan pilih foto yang lebih kecil."
          );
          setLoading(false);
          return;
        }
        payload.avatar = formData.avatar;
      }

      // Kirim ke backend
      const response = await api.put("/api/users/me", payload);

      // Update state global di App.jsx
      if (onUpdateProfile) {
        onUpdateProfile(response.data.user || response.data);
      }

      alert("Profil berhasil diperbarui!");
      navigate("/profile");
    } catch (error) {
      console.error("Gagal update profil:", error);
      const errorMsg =
        error.response?.data?.message ||
        error.message ||
        "Gagal memperbarui profil";
      alert(`Gagal memperbarui profil: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#4F75FF] font-sans">
      <div className="flex justify-center pb-20 pt-10 px-4">
        <div className="w-full max-w-3xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Avatar Besar */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-white/20 shadow-xl">
                  <img
                    src={formData.avatar}
                    alt="Profile Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <input
                  type="file"
                  id="avatar-input"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("avatar-input").click()
                  }
                  className="absolute bottom-4 right-4 bg-[#E3FB52] p-3 rounded-full shadow-lg hover:bg-[#d4ec43] transition text-black border-4 border-[#4F75FF] cursor-pointer"
                  title="Ganti Foto"
                >
                  <Pencil size={24} fill="black" />
                </button>
              </div>
            </div>

            {/* Input: Nama Lengkap */}
            <div className="space-y-2">
              <label className="text-white font-medium text-lg ml-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-4 rounded-lg bg-white text-gray-900 font-semibold text-lg focus:outline-none focus:ring-4 focus:ring-white/20"
                placeholder="Masukkan nama lengkap"
                required
              />
            </div>

            {/* Input: Alamat */}
            <div className="space-y-2">
              <label className="text-white font-medium text-lg ml-1">
                Alamat
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full p-4 rounded-lg bg-white text-gray-900 font-semibold text-lg focus:outline-none focus:ring-4 focus:ring-white/20"
                placeholder="Masukkan alamat"
              />
            </div>

            {/* Input: Email */}
            <div className="space-y-2">
              <label className="text-white font-medium text-lg ml-1">
                Email
              </label>
              <input
                type="text"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-4 rounded-lg bg-white text-gray-900 font-semibold text-lg focus:outline-none focus:ring-4 focus:ring-white/20"
                placeholder="Masukkan email"
                disabled
              />
            </div>

            {/* Input: No Telephone */}
            <div className="space-y-2">
              <label className="text-white font-medium text-lg ml-1">
                No Telephone
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-4 rounded-lg bg-white text-gray-900 font-semibold text-lg focus:outline-none focus:ring-4 focus:ring-white/20"
                placeholder="+62 8xxxxx"
              />
            </div>

            {/* Tombol Simpan */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E3FB52] text-black font-bold text-xl py-4 rounded-lg shadow-lg hover:bg-[#d4ec43] transition transform hover:-translate-y-1 mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
