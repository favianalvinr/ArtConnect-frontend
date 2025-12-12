import React, { useState, useEffect } from "react";
import { Search, Calendar, MapPin, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";

const Acara = () => {
  const navigate = useNavigate();
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch events from backend
  useEffect(() => {
    let isMounted = true;
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await api.get("/api/events", {
          params: { q: searchTerm },
        });
        // Transform data to match event format
        const transformedData = response.data.map((event) => ({
          id: event.id,
          title: event.title,
          date: new Date(event.date).toLocaleDateString("id-ID", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
          price: event.price || "Gratis",
          location: event.location || "TBD",
          image: event.imageUrl || null,
        }));
        setEventsList(transformedData);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("Gagal memuat acara");
        setEventsList([]);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(() => {
      if (isMounted) fetchEvents();
    }, 350);

    return () => {
      isMounted = false;
      clearTimeout(debounce);
    };
  }, [searchTerm]);

  return (
    <div className="min-h-screen bg-[#4F75FF] font-sans pb-20">
      {/* Container Utama */}
      <div className="container mx-auto px-6 lg:px-16 pt-10">
        {/* --- 1. SEARCH BAR --- */}
        <div className="flex justify-center mb-12">
          <div className="relative w-full max-w-4xl">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Telusuri acara yang kamu inginkan?"
              className="w-full py-4 pl-6 pr-12 rounded-lg text-gray-700 bg-white focus:outline-none focus:ring-4 focus:ring-blue-400/50 shadow-md text-base placeholder:text-gray-400"
            />
            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={24} />
            </div>
          </div>
        </div>

        {/* --- 2. LOADING STATE --- */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">Memuat acara...</div>
          </div>
        )}

        {/* --- 3. ERROR STATE --- */}
        {error && (
          <div className="flex justify-center items-center py-20">
            <div className="text-red-400 text-lg">{error}</div>
          </div>
        )}

        {/* --- 4. GRID ACARA --- */}
        {!loading && !error && eventsList.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {eventsList.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/acara/${item.id}`)}
                className="bg-white p-3 rounded-[16px] shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col h-full group cursor-pointer overflow-hidden"
              >
                {/* Gambar Card */}
                <div className="relative w-full aspect-[4/3] rounded-[12px] overflow-hidden mb-3 bg-gray-200">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-300 text-gray-500">
                      No Image
                    </div>
                  )}
                </div>

                {/* Konten Card */}
                <div className="flex flex-col flex-1 px-1">
                  {/* Judul */}
                  <h3 className="font-bold text-gray-900 text-lg mb-2 leading-tight truncate">
                    {item.title}
                  </h3>

                  {/* Info Tanggal */}
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1.5">
                    <Calendar size={14} className="text-gray-500 shrink-0" />
                    <span>{item.date}</span>
                  </div>

                  {/* Info Harga */}
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1.5">
                    <Wallet size={14} className="text-gray-500 shrink-0" />
                    <span>{item.price}</span>
                  </div>

                  {/* Info Lokasi */}
                  <div className="flex items-center gap-1.5 text-gray-500 text-[10px] font-medium mb-4 w-full">
                    <MapPin size={14} className="text-gray-500 shrink-0" />
                    <span
                      className="truncate tracking-tight w-full"
                      title={item.location}
                    >
                      {item.location}
                    </span>
                  </div>

                  {/* Tombol Lihat Daftar */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/acara/${item.id}`);
                    }}
                    className="mt-auto w-full bg-[#E3FB52] hover:bg-[#d9f046] text-black font-bold py-3 rounded-lg transition-colors text-sm shadow-sm"
                  >
                    Lihat Daftar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- 5. EMPTY STATE --- */}
        {!loading && !error && eventsList.length === 0 && (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">
              Belum ada acara yang tersedia
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Acara;
