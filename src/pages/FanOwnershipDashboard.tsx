import React, { useState, useEffect } from 'react';
import { Twitter, MessageCircle, Link as LinkIcon, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FanOwnershipDashboard() {
  const CURRENT_OWNERS = 1537;
  const TARGET_OWNERS = 3000;
  const PROGRESS_PERCENTAGE = (CURRENT_OWNERS / TARGET_OWNERS) * 100;

  const [displayCount, setDisplayCount] = useState(0);
  const [copied, setCopied] = useState(false);

  // Count-up animation
  useEffect(() => {
    let animationFrameId: NodeJS.Timeout;
    let currentValue = 0;
    const duration = 2000; // 2 seconds
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      currentValue = Math.floor(progress * CURRENT_OWNERS);
      setDisplayCount(currentValue);

      if (progress < 1) {
        animationFrameId = setTimeout(animate, 16); // ~60fps
      }
    };

    animate();

    return () => clearTimeout(animationFrameId);
  }, []);

  const handleTwitterShare = () => {
    const text = `I'm now an owner of @StrfordPaddock FC! Join us in building a fan-owned football club. We're at ${CURRENT_OWNERS} owners and growing! 🔴`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleWhatsAppShare = () => {
    const text = `I'm now an owner of Stretford Paddock FC! Join us in building a fan-owned football club. We're at ${CURRENT_OWNERS} owners and growing! 🔴`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleCopyLink = () => {
    const pageUrl = window.location.href;
    navigator.clipboard.writeText(pageUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950/20 to-black">
      {/* Header Navigation */}
      <div className="fixed top-0 left-0 right-0 bg-black/80 backdrop-blur z-40 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-white hover:text-red-500 transition-colors font-bold text-lg">
            ← Back
          </Link>
          <h1 className="text-white font-bold text-xl">Fan Ownership</h1>
          <div className="w-16"></div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Main Counter */}
          <div className="text-center mb-12">
            {/* Large Counter Display */}
            <div className="mb-8">
              <div className="inline-block">
                <div className="text-8xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-600 to-amber-500 leading-none mb-4">
                  {displayCount.toLocaleString()}
                </div>
                <p className="text-2xl sm:text-4xl font-bold text-white tracking-tight mt-4">
                  Owners and Growing
                </p>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-300 text-lg mb-12 max-w-2xl mx-auto">
              Stretford Paddock FC is a fan-owned football club. Every membership represents a vote, a voice, and a stake in our future.
            </p>
          </div>

          {/* Progress Section */}
          <div className="bg-gradient-to-br from-blue-950/40 to-indigo-950/40 rounded-xl p-8 border border-blue-500/30 mb-12">
            {/* Progress Label */}
            <div className="flex justify-between items-center mb-4">
              <span className="text-amber-400 font-semibold text-lg">Progress Toward 3,000 Owners</span>
              <span className="text-white font-bold text-2xl">{Math.round(PROGRESS_PERCENTAGE)}%</span>
            </div>

            {/* Progress Bar */}
            <div className="relative w-full h-12 bg-gray-800 rounded-full overflow-hidden border-2 border-gray-700">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-red-600 to-amber-500 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-4"
                style={{ width: `${PROGRESS_PERCENTAGE}%` }}
              >
                <span className="text-white font-bold text-sm drop-shadow-lg">
                  {displayCount.toLocaleString()}/{TARGET_OWNERS.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Progress Text */}
            <p className="text-gray-300 text-center mt-6 text-lg">
              We're <span className="text-amber-400 font-bold">{Math.round(PROGRESS_PERCENTAGE)}%</span> of the way to our goal of{' '}
              <span className="text-white font-bold">{TARGET_OWNERS.toLocaleString()} owners!</span>
            </p>

            {/* Remaining Count */}
            <p className="text-gray-400 text-center mt-3">
              <span className="text-red-400 font-semibold">{(TARGET_OWNERS - CURRENT_OWNERS).toLocaleString()} more owners</span> needed to reach our target
            </p>
          </div>

          {/* Share Section */}
          <div className="bg-gradient-to-br from-amber-950/30 to-red-950/30 rounded-xl p-8 border border-amber-500/30 text-center">
            <p className="text-gray-200 text-lg mb-6 font-semibold">
              Every new owner makes us stronger.
            </p>
            <p className="text-amber-400 text-xl font-bold mb-8">
              Share the mission.
            </p>

            {/* Share Buttons */}
            <div className="flex flex-wrap justify-center gap-4">
              {/* Twitter Share */}
              <button
                onClick={handleTwitterShare}
                className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 active:scale-95"
              >
                <Twitter className="w-5 h-5" />
                <span>Share on Twitter</span>
              </button>

              {/* WhatsApp Share */}
              <button
                onClick={handleWhatsAppShare}
                className="flex items-center gap-3 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Share on WhatsApp</span>
              </button>

              {/* Copy Link */}
              <button
                onClick={handleCopyLink}
                className={`flex items-center gap-3 px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 active:scale-95 ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-5 h-5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            {/* Share Text */}
            <p className="text-gray-400 text-sm mt-6">
              Share this page to invite others to join our fan-owned community
            </p>
          </div>

          {/* Call to Action */}
          <div className="mt-12 text-center">
            <button className="bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-700 hover:to-amber-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 active:scale-95">
              Become an Owner Today
            </button>
            <p className="text-gray-400 text-sm mt-4">
              Join {CURRENT_OWNERS.toLocaleString()} other passionate fans
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
