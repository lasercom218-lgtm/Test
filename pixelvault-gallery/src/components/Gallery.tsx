import React, { useState } from 'react';
import { Trash2, Edit3, Calendar, Share2, Folder, Mail, Twitter, MessageCircle, Copy, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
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

interface GalleryProps {
  images: Image[];
  albums: Album[];
  onDelete: (id: number) => void;
  onEdit: (image: Image) => void;
  onMoveToAlbum: (imageId: number, albumId: number | null) => void;
}

export default function Gallery({ images, albums, onDelete, onEdit, onMoveToAlbum }: GalleryProps) {
  const [activeMenu, setActiveMenu] = useState<{ id: number; type: 'share' | 'album' } | null>(null);

  const handleShare = async (image: Image, platform: string) => {
    const shareData = {
      title: image.name,
      text: 'Check out this photo from my PixelVault Gallery!',
      url: window.location.href,
    };

    const text = encodeURIComponent(shareData.text);
    const url = encodeURIComponent(shareData.url);

    switch (platform) {
      case 'email':
        window.location.href = `mailto:?subject=${encodeURIComponent(image.name)}&body=${text}%20${url}`;
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${text}%20${url}`, '_blank');
        break;
      case 'copy':
        navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
        break;
    }
    setActiveMenu(null);
  };

  if (images.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 text-zinc-400 mb-4">
          <Edit3 size={24} />
        </div>
        <h3 className="text-lg font-medium text-zinc-900">No photos yet</h3>
        <p className="text-zinc-500">Upload your first photo to start your gallery.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence mode="popLayout">
        {images.map((image) => (
          <motion.div
            key={image.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="group relative aspect-square bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-200"
          >
            <img
              src={image.data}
              alt={image.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
              <div className="flex justify-end gap-2">
                <div className="relative">
                  <button
                    onClick={() => setActiveMenu(activeMenu?.id === image.id && activeMenu?.type === 'album' ? null : { id: image.id, type: 'album' })}
                    className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white rounded-lg transition-colors"
                    title="Move to Album"
                  >
                    <Folder size={18} />
                  </button>
                  {activeMenu?.id === image.id && activeMenu?.type === 'album' && (
                    <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-zinc-200 p-1 min-w-[160px] z-50">
                      <button
                        onClick={() => { onMoveToAlbum(image.id, null); setActiveMenu(null); }}
                        className="w-full text-left px-3 py-2 text-xs font-medium hover:bg-zinc-50 rounded-lg text-zinc-600"
                      >
                        None (All Photos)
                      </button>
                      {albums.map(album => (
                        <button
                          key={album.id}
                          onClick={() => { onMoveToAlbum(image.id, album.id); setActiveMenu(null); }}
                          className="w-full text-left px-3 py-2 text-xs font-medium hover:bg-zinc-50 rounded-lg text-zinc-600"
                        >
                          {album.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    onClick={() => setActiveMenu(activeMenu?.id === image.id && activeMenu?.type === 'share' ? null : { id: image.id, type: 'share' })}
                    className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white rounded-lg transition-colors"
                    title="Share"
                  >
                    <Share2 size={18} />
                  </button>
                  {activeMenu?.id === image.id && activeMenu?.type === 'share' && (
                    <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-zinc-200 p-1 min-w-[140px] z-50">
                      <button onClick={() => handleShare(image, 'email')} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-zinc-50 rounded-lg text-zinc-600">
                        <Mail size={14} /> Email
                      </button>
                      <button onClick={() => handleShare(image, 'twitter')} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-zinc-50 rounded-lg text-zinc-600">
                        <Twitter size={14} /> Twitter
                      </button>
                      <button onClick={() => handleShare(image, 'whatsapp')} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-zinc-50 rounded-lg text-zinc-600">
                        <MessageCircle size={14} /> WhatsApp
                      </button>
                      <button onClick={() => handleShare(image, 'copy')} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-zinc-50 rounded-lg text-zinc-600 border-t border-zinc-100 mt-1">
                        <Copy size={14} /> Copy Link
                      </button>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onEdit(image)}
                  className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit3 size={18} />
                </button>
                <button
                  onClick={() => onDelete(image.id)}
                  className="p-2 bg-red-500/80 hover:bg-red-500 backdrop-blur-md text-white rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <div className="text-white">
                <p className="text-sm font-medium truncate">{image.name}</p>
                <div className="flex items-center gap-1 text-[10px] opacity-80 mt-1">
                  <Calendar size={10} />
                  {new Date(image.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
