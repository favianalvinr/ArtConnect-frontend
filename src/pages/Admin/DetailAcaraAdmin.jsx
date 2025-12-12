import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import { ArrowLeft, Trash2 } from "lucide-react";
import api from "../../utils/api";

const DetailAcaraAdmin = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // === 1. AMBIL DATA DARI BACKEND API ===
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/api/events/${id}`);
        setEvent(response.data);
      } catch (err) {
        console.error("Gagal ambil data event:", err);
        setError(err.response?.data?.message || "Gagal memuat data event");
        if (err.response?.status === 401) {
          navigate("/admin/masuk");
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    }
  }, [id, navigate]);

  // === 2. FUNGSI HAPUS ===
  const handleDelete = async () => {
    if (window.confirm("Yakin ingin menghapus acara ini?")) {
      try {
        await api.delete(`/api/events/${id}`);
        alert("Acara berhasil dihapus");
        navigate("/admin/acara");
      } catch (error) {
        console.error("Gagal hapus:", error);
        alert(error.response?.data?.message || "Gagal menghapus acara");
      }
    }
  };

  // Helper Format Tanggal Indonesia
  const formatDateIndo = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Helper Format Rupiah
  const formatRupiah = (angka) => {
    if (!angka || angka === 0 || angka === "0") return "Gratis";
    return `Rp ${Number(angka).toLocaleString("id-ID")}`;
  };

  if (loading)
    return <div className="text-white text-center mt-20">Loading...</div>;
  if (error)
    return <div className="text-white text-center mt-20">Error: {error}</div>;
  if (!event)
    return (
      <div className="text-white text-center mt-20">Event tidak ditemukan</div>
    );

  return (
    <div className="min-h-screen bg-[#4F75FF] font-sans flex">
      {/* Sidebar Admin */}
      <AdminSidebar />

      {/* Area Konten Utama */}
      <div className="flex-1 ml-64 flex flex-col h-screen">
        {/* Header Biru */}
        <div className="h-24 px-10 flex items-center gap-4 bg-[#4F75FF] shrink-0">
          <button
            onClick={() => navigate("/admin/acara")}
            className="text-white hover:bg-white/20 p-2 rounded-full transition"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-bold text-white tracking-wide">
            Detail Acara
          </h1>
        </div>

        {/* Konten Putih */}
        <main className="flex-1 bg-white p-10 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {/* Judul Besar */}
            <div className="flex justify-between items-start mb-6">
              <h1 className="text-4xl font-extrabold text-gray-900">
                {event.title}
              </h1>
              {/* Tombol Hapus (Opsional, letakkan disini agar rapi) */}
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg font-bold hover:bg-red-200 transition text-sm"
              >
                <Trash2 size={16} /> Hapus
              </button>
            </div>

            {/* Gambar Utama */}
            <div className="w-full h-[400px] bg-gray-200 rounded-xl overflow-hidden mb-10 shadow-sm">
              <img
                src={event.imageUrl || "https://via.placeholder.com/1000x400"}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* GRID LAYOUT: Deskripsi (Kiri) & Detail Teks (Kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
              {/* === KOLOM KIRI: DESKRIPSI === */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Deskripsi
                </h3>
                <p className="text-gray-700 text-base leading-relaxed text-justify whitespace-pre-line">
                  {event.description || "-"}
                </p>
              </div>

              {/* === KOLOM KANAN: RINCIAN TEKS (Sesuai Gambar Figma) === */}
              <div className="flex flex-col h-full justify-between">
                {/* List Informasi (Tanpa Ikon) */}
                <div className="space-y-5 text-lg">
                  {/* Kategori */}
                  <div className="grid grid-cols-[150px_auto]">
                    <span className="font-bold text-gray-800">Kategori</span>
                    <span className="text-gray-800 font-medium">: -</span>
                  </div>

                  {/* Hari, Tanggal */}
                  <div className="grid grid-cols-[150px_auto]">
                    <span className="font-bold text-gray-800">
                      Hari, Tanggal
                    </span>
                    <span className="text-gray-800 font-medium">
                      : {formatDateIndo(event.date)}
                    </span>
                  </div>

                  {/* Waktu */}
                  <div className="grid grid-cols-[150px_auto]">
                    <span className="font-bold text-gray-800">Waktu</span>
                    <span className="text-gray-800 font-medium">
                      : {event.time || "-"}
                    </span>
                  </div>

                  {/* Harga Tiket */}
                  <div className="grid grid-cols-[150px_auto]">
                    <span className="font-bold text-gray-800">Harga Tiket</span>
                    <span className="text-gray-800 font-medium">
                      : {formatRupiah(event.price)}
                    </span>
                  </div>

                  {/* Alamat */}
                  <div className="grid grid-cols-[150px_auto]">
                    <span className="font-bold text-gray-800">Alamat</span>
                    <span className="text-gray-800 font-medium leading-snug">
                      : {event.location || "-"}
                    </span>
                  </div>
                </div>

                {/* Tombol Kembali (Kuning) di Kanan Bawah */}
                <div className="flex justify-end mt-12">
                  <button
                    onClick={() => navigate("/admin/acara")}
                    className="bg-[#E3FB52] hover:bg-[#d9f046] text-black font-bold py-3 px-10 rounded-xl transition shadow-sm"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DetailAcaraAdmin;
