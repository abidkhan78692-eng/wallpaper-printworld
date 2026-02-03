"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import LogoutButton from "./Logout";

interface User {
  id: number;
  name: string;
  email: string;
  number: string | null;
  image_url: string | null;
}

const UserProfileOnly: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [mobile, setMobile] = useState("");
  const [imageError, setImageError] = useState(false);

  // Fetch user info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Save number
  const handleAddMobile = async () => {
    if (!mobile) return;
    setUpdating(true);
    try {
      const res = await fetch("/api/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: mobile }),
      });
      const data = await res.json();
      if (data.success) setUser(data.user);
    } catch (err) {
      console.error("Error updating number:", err);
    } finally {
      setUpdating(false);
    }
  };

  const getDefaultImageUrl = (name: string | null | undefined) => {
    const encodedName = (name || "User").replace(/\s+/g, "+");
    const defaultUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&size=96`;
    
    return defaultUrl;
  };

  const displayImageUrl =
    user?.image_url && user.image_url.trim() !== "" && !imageError
      ? user.image_url
      : getDefaultImageUrl(user?.name);



  if (loading) return <p className="text-center mt-10">Loading profile...</p>;
  if (!user) return <p className="text-center mt-10">No user found.</p>;

  return (
    <div className="w-full mx-auto px-10 py-3 shadow-lg rounded-2xl flex items-center justify-between bg-white">
      <div className="flex items-center gap-6">
        {/* Profile Image */}
        <div className="w-24 h-24 relative rounded-full overflow-hidden border border-gray-300 flex-shrink-0">
          <Image
            src={displayImageUrl}
            alt={user.name || "Profile"}
            fill
            className="object-cover"
            onError={() => setImageError(true)}
            unoptimized
          />
        </div>

        {/* Name + Email + Mobile */}
        <div className="flex-1">
          <h2 className="text-xl font-semibold">
            {user.name ?? "Unnamed User"}
          </h2>
          <p className="text-gray-600">
            {user.email ?? "No email available"}
          </p>

          {user.number ? (
            <p className="mt-2 text-gray-800">
              Mobile: <span className="font-medium">{user.number}</span>
            </p>
          ) : (
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="border rounded-lg px-4 py-2 flex-1"
                placeholder="Enter your mobile number"
              />
              <button
                onClick={handleAddMobile}
                disabled={updating}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg whitespace-nowrap"
              >
                {updating ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>
      </div>
      <LogoutButton />
    </div>
  );
};

export default React.memo(UserProfileOnly);
