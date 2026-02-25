import React, { useState, useEffect } from 'react';
import { Camera, Plus, Folder, Grid, FolderPlus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Gallery from './components/Gallery';
import ImageUpload from './components/ImageUpload';
import ImageEditor from './components/ImageEditor';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Image {
  id: number;
  data: string;
  name: string;
  album_id: number | null;
  created_at: string;
}

interface Album {
  id: number;
  name: string;
}

export default function App() {
  const [images, setImages] = useState<Image[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null);
  const [editingImage, setEditingImage] = useState<{ src: string; name: string; id?: number } | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showNewAlbum, setShowNewAlbum] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchImages();
    fetchAlbums();
  }, [selectedAlbumId]);

  const fetchImages = async () => {
    try {
      const url = selectedAlbumId 
        ? `/api/images?albumId=${selectedAlbumId}` 
        : '/api/images';
      const response = await fetch(url);
      const data = await response.json();
      setImages(data);
    } catch (error) {
      console.error('Failed to fetch images:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAlbums = async () => {
    try {
      const response = await fetch('/api/albums');
      const data = await response.json();
      setAlbums(data);
    } catch (error) {
      console.error('Failed to fetch albums:', error);
    }
  };

  const handleCreateAlbum = async () => {
    if (!newAlbumName.trim()) return;
    try {
      const response = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newAlbumName })
      });
      if (response.ok) {
        setNewAlbumName('');
        setShowNewAlbum(false);
        fetchAlbums();
      }
    } catch (error) {
      console.error('Failed to create album:', error);
    }
  };

  const handleDeleteAlbum = async (id: number) => {
    if (!confirm('Delete this album? Photos will remain in your gallery.')) return;
    try {
      const response = await fetch(`/api/albums/${id}`, { method: 'DELETE' });
      if (response.ok) {
        if (selectedAlbumId === id) setSelectedAlbumId(null);
        fetchAlbums();
      }
    } catch (error) {
      console.error('Failed to delete album:', error);
    }
  };

  const handleImageSelected = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setEditingImage({
        src: reader.result as string,
        name: file.name
      });
      setShowUpload(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEditedImage = async (editedData: string) => {
    try {
      const response = await fetch('/api/images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: editedData,
          name: editingImage?.name || 'edited-image.jpg',
          mimeType: 'image/jpeg',
          albumId: selectedAlbumId
        })
      });

      if (response.ok) {
        fetchImages();
        setEditingImage(null);
      }
    } catch (error) {
      console.error('Failed to save image:', error);
    }
  };

  const handleDeleteImage = async (id: number) => {
    try {
      const response = await fetch(`/api/images/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setImages(images.filter(img => img.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete image:', error);
    }
  };

  const handleMoveToAlbum = async (imageId: number, albumId: number | null) => {
    try {
      const response = await fetch(`/api/images/${imageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ albumId: albumId === null ? 'null' : albumId })
      });
      if (response.ok) {
        fetchImages();
      }
    } catch (error) {
      console.error('Failed to move image:', error);
    }
  };

  const handleEditExisting = (image: Image) => {
    setEditingImage({
      src: image.data,
      name: image.name,
      id: image.id
    });
  };

  return (
    <div className="flex h-screen bg-zinc-50 text-zinc-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Camera size={16} />
            </div>
            <h1 className="text-lg font-bold tracking-tight">PixelVault</h1>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <button
            onClick={() => setSelectedAlbumId(null)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors",
              selectedAlbumId === null ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
            )}
          >
            <Grid size={18} />
            All Photos
          </button>

          <div className="pt-4 pb-2">
            <div className="px-3 flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Albums
              <button 
                onClick={() => setShowNewAlbum(true)}
                className="hover:text-zinc-900 transition-colors"
              >
                <FolderPlus size={14} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showNewAlbum && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-3 py-2"
              >
                <input
                  autoFocus
                  type="text"
                  placeholder="Album name..."
                  value={newAlbumName}
                  onChange={(e) => setNewAlbumName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateAlbum()}
                  onBlur={() => !newAlbumName && setShowNewAlbum(false)}
                  className="w-full bg-zinc-100 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {albums.map((album) => (
            <div key={album.id} className="group relative">
              <button
                onClick={() => setSelectedAlbumId(album.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors",
                  selectedAlbumId === album.id ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                )}
              >
                <Folder size={18} />
                <span className="truncate pr-6">{album.name}</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteAlbum(album.id);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-100">
          <button
            onClick={() => setShowUpload(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-900 text-white rounded-xl text-sm font-medium hover:bg-zinc-800 transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Upload Photo</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-zinc-200 px-8 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-bold tracking-tight">
            {selectedAlbumId ? albums.find(a => a.id === selectedAlbumId)?.name : 'All Photos'}
          </h2>
          <div className="text-xs text-zinc-400 font-medium">
            {images.length} photos
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {showUpload && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12 bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">New Upload</h3>
                <button 
                  onClick={() => setShowUpload(false)}
                  className="text-sm text-zinc-400 hover:text-zinc-900 transition-colors"
                >
                  Cancel
                </button>
              </div>
              <ImageUpload onImageSelected={handleImageSelected} />
            </motion.div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-square bg-zinc-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <Gallery 
              images={images} 
              albums={albums}
              onDelete={handleDeleteImage} 
              onEdit={handleEditExisting}
              onMoveToAlbum={handleMoveToAlbum}
            />
          )}
        </div>
      </main>

      {/* Image Editor Modal */}
      {editingImage && (
        <ImageEditor
          imageSrc={editingImage.src}
          onSave={handleSaveEditedImage}
          onCancel={() => setEditingImage(null)}
        />
      )}
    </div>
  );
}
