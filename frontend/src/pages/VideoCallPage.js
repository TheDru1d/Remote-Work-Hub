import React from 'react';
import { useParams } from 'react-router-dom';

function VideoCallPage() {
  const { roomId } = useParams();

  return (
    <div className="h-screen bg-black flex items-center justify-center">
      <div className="text-white text-center">
        <h1 className="text-3xl font-bold mb-4">Video Call Room: {roomId}</h1>
        <div className="bg-gray-800 rounded-lg p-8 max-w-2xl">
          <div className="bg-gray-900 aspect-video rounded-lg flex items-center justify-center mb-4">
            <span className="text-gray-500">Camera will appear here</span>
          </div>
          <p className="text-gray-400">WebRTC video call setup in progress...</p>
        </div>
      </div>
    </div>
  );
}

export default VideoCallPage;
