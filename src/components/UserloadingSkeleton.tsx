import React from 'react';

// --- UserListSkeleton Component ---
 const UserCardSkeleton = () => (
  <div className="flex items-center w-full bg-white border border-gray-200 rounded-lg p-4 shadow-sm animate-pulse">
    
    {/* Avatar Placeholder */}
    <div className="w-11 h-11 rounded-full bg-gray-200 border-2 border-transparent mr-4 flex-shrink-0"></div>

    {/* Main content (Name, Email, Controls) */}
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative w-full gap-3">
      <div className="flex flex-col w-full md:w-auto overflow-hidden">
        {/* Name Placeholder */}
        <div className="h-4 bg-gray-200 rounded w-40 mb-1"></div>
        {/* Email Placeholder */}
        <div className="h-3 bg-gray-100 rounded w-64"></div>
      </div>

      {/* Controls Placeholder */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Role Selector Placeholder */}
        <div className="h-8 bg-gray-200 rounded-lg w-32"></div>
        {/* Department Selector Placeholder */}
        <div className="h-8 bg-gray-200 rounded-lg w-40 sm:w-48"></div>
        {/* Delete Button Placeholder */}
        <div className="p-2 w-10 h-10 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  </div>
);

export default UserCardSkeleton;