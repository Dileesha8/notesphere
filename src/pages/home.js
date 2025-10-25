import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  setDoc,
} from "firebase/firestore";
import DarkModeToggle from "../components/darkmodetoggle";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const userEmail = location.state?.email || "adileesha300@gmail.com";
  const ADMIN_EMAIL = "adileesha300@gmail.com";

  const [subject, setSubject] = useState("");
  const [code, setCode] = useState("");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [viewFavorites, setViewFavorites] = useState(false);

  useEffect(() => {
    fetchNotes();
    fetchFavorites();
  }, [userEmail]);

  const handleSubmit = async () => {
    if (!subject || !code || !link) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      if (editId) {
        await updateDoc(doc(db, "notes", editId), {
          subject,
          code,
          url: link,
        });
        setEditId(null);
        alert("Note updated.");
      } else {
        await addDoc(collection(db, "notes"), {
          subject,
          code,
          url: link,
        });
        alert("Note added.");
      }

      setSubject("");
      setCode("");
      setLink("");
      fetchNotes();
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const fetchNotes = async () => {
    const q = query(collection(db, "notes"));
    const querySnapshot = await getDocs(q);
    const notesArr = querySnapshot.docs.map((docSnap) => ({
      ...docSnap.data(),
      id: docSnap.id,
    }));
    setNotes(notesArr);
  };

  const fetchFavorites = async () => {
    const favKey = `favorites_${userEmail}`;
    const favs = JSON.parse(localStorage.getItem(favKey)) || [];
    setFavorites(favs);
  };

  const toggleFavorite = (id) => {
    const favKey = `favorites_${userEmail}`;
    let updatedFavs = [...favorites];
    if (favorites.includes(id)) {
      updatedFavs = updatedFavs.filter((fid) => fid !== id);
    } else {
      updatedFavs.push(id);
    }
    setFavorites(updatedFavs);
    localStorage.setItem(favKey, JSON.stringify(updatedFavs));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await deleteDoc(doc(db, "notes", id));
      fetchNotes();
    } catch (error) {
      alert("Error deleting note: " + error.message);
    }
  };

  const startEdit = (note) => {
    setEditId(note.id);
    setSubject(note.subject);
    setCode(note.code);
    setLink(note.url);
  };

  const handleLogout = () => {
    navigate("/");
  };

  const filteredNotes = (viewFavorites
    ? notes.filter((note) => favorites.includes(note.id))
    : notes
  ).filter((note) =>
    note.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-white dark:bg-black text-black dark:text-white px-4 sm:px-6 md:px-12 py-8">
      <DarkModeToggle />
      <div className="max-w-4xl mx-auto">
        {/* Profile Section */}
        <div className="mb-6 border border-gray-700 p-4 rounded bg-gray-900">
          <h1 className="text-xl font-bold mb-2">👤 Profile</h1>
          <p>Email: <span className="text-blue-400">{userEmail}</span></p>
          {userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() && (
            <p>Total Notes Uploaded: <span className="font-bold">{notes.length}</span></p>
          )}
          <button
            onClick={handleLogout}
            className="mt-3 bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {/* Search + Toggle View */}
        <div className="flex justify-between items-center mb-4">
          <input
            type="text"
            placeholder="Search by subject..."
            className="border p-2 w-full text-black"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            className="ml-4 text-sm text-blue-400 underline"
            onClick={() => setViewFavorites(!viewFavorites)}
          >
            {viewFavorites ? "🔁 View All" : "⭐ View Favorites"}
          </button>
        </div>

        {/* Upload / Edit Section */}
        {userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() && (
          <div className="border border-gray-700 p-4 mb-6 bg-gray-900 rounded">
            <h2 className="font-bold mb-2 text-white">
              {editId ? "Edit Note" : "Upload New Note"}
            </h2>
            <input
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="border p-2 w-full mb-2 text-black"
            />
            <input
              placeholder="Course Code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="border p-2 w-full mb-2 text-black"
            />
            <input
              placeholder="Google Drive Link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="border p-2 w-full mb-2 text-black"
            />
            <button
              onClick={handleSubmit}
              className="bg-green-600 text-white px-4 py-2 mt-2 rounded"
            >
              {editId ? "Update Note" : "Upload"}
            </button>
            {editId && (
              <button
                onClick={() => {
                  setEditId(null);
                  setSubject("");
                  setCode("");
                  setLink("");
                }}
                className="ml-4 text-sm text-gray-300 hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>
        )}

        {/* Notes List */}
        <h2 className="text-xl font-semibold mb-2 text-white">
          {viewFavorites ? "⭐ Favorite Notes" : "📚 Available Notes"}
        </h2>
        {filteredNotes.map((note) => (
          <div key={note.id} className="border border-gray-700 p-3 mb-2 rounded bg-gray-800">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-white">
                  {note.subject} ({note.code})
                </h3>
                <a
                  href={note.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 underline"
                >
                  View Note
                </a>
              </div>
              <button
                onClick={() => toggleFavorite(note.id)}
                className="text-yellow-300 text-xl"
              >
                {favorites.includes(note.id) ? "★" : "☆"}
              </button>
            </div>
            {userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() && (
              <div className="mt-2 flex gap-3">
                <button
                  onClick={() => startEdit(note)}
                  className="text-yellow-400 hover:underline"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="text-red-400 hover:underline"
                >
                  🗑 Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
