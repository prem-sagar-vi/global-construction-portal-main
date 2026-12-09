import React, { useState } from 'react';

interface ProfileUploadProps {
  username: string;
  currentPicUrl?: string;
  onUploadSuccess: (newUrl: string) => void;
}

export const ProfilePictureUpload: React.FC<ProfileUploadProps> = ({
  username,
  currentPicUrl,
  onUploadSuccess,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      // 1. Upload image directly to Cloudinary (Free)
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'YOUR_UPLOAD_PRESET'); // e.g., 'portal_profiles'

      const cloudRes = await fetch(
        'https://cloudinary.com',
        {
          method: 'POST',
          body: formData,
        }
      );

      const cloudData = await cloudRes.json();
      const permanentImageUrl: string = cloudData.secure_url;

      // 2. Send ONLY the URL string to your Render Backend to save in TiDB
      const backendRes = await fetch('https://onrender.com', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // Add your Authorization: Bearer <JWT> header here if protected
        },
        body: JSON.stringify({
          username: username,
          profilePicUrl: permanentImageUrl,
        }),
      });

      if (!backendRes.ok) throw new Error('Failed to save URL to database');

      onUploadSuccess(permanentImageUrl);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to update profile picture.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <img
        src={currentPicUrl || 'https://placeholder.com'}
        alt="Profile"
        style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover' }}
      />
      <br />
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
    </div>
  );
};
