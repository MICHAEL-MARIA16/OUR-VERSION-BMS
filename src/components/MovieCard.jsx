import React from 'react'
import { Star, Clock, Calendar } from 'lucide-react'
import { utils } from '../lib/supabase'

const MovieCard = ({ movie, onClick, showBookButton = true }) => {
  const handleCardClick = () => {
    if (onClick) {
      onClick(movie)
    }
  }

  return (
    <div 
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer group overflow-hidden"
      onClick={handleCardClick}
    >
      {/* Movie Poster */}
      <div className="relative overflow-hidden rounded-t-2xl">
        <img
          src={movie.poster_url || '/api/placeholder/300/450'}
          alt={movie.title}
          className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = '/api/placeholder/300/450'
          }}
        />
        
        {/* Rating Badge */}
        {movie.rating && (
          <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-lg flex items-center gap-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{movie.rating}</span>
          </div>
        )}

        {/* Language Badge */}
        <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-medium">
          {movie.language}
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Movie Details */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <h3 className="font-bold text-lg text-gray-900 line-clamp-2 group-hover:text-red-600 transition-colors duration-200">
          {movie.title}
        </h3>

        {/* Genre */}
        <div className="flex flex-wrap gap-2">
          {movie.genre && movie.genre.split(',').map((genre, index) => (
            <span
              key={index}
              className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium"
            >
              {genre.trim()}
            </span>
          ))}
        </div>

        {/* Duration and Release Date */}
        <div className="flex items-center justify-between text-sm text-gray-600">
          {movie.duration && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{movie.duration} min</span>
            </div>
          )}
          {movie.release_date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(movie.release_date).getFullYear()}</span>
            </div>
          )}
        </div>

        {/* Description */}
        {movie.description && (
          <p className="text-gray-600 text-sm line-clamp-3">
            {movie.description}
          </p>
        )}

        {/* Book Now Button */}
        {showBookButton && (
          <button 
            className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white py-3 rounded-xl font-semibold hover:from-red-600 hover:to-pink-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
            onClick={(e) => {
              e.stopPropagation()
              handleCardClick()
            }}
          >
            Book Now
          </button>
        )}
      </div>
    </div>
  )
}

// Loading skeleton for movie cards
export const MovieCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
      {/* Poster Skeleton */}
      <div className="h-80 bg-gray-200" />
      
      {/* Details Skeleton */}
      <div className="p-4 space-y-3">
        {/* Title Skeleton */}
        <div className="h-6 bg-gray-200 rounded w-3/4" />
        
        {/* Genre Skeleton */}
        <div className="flex gap-2">
          <div className="h-4 bg-gray-200 rounded-full w-16" />
          <div className="h-4 bg-gray-200 rounded-full w-20" />
        </div>
        
        {/* Duration Skeleton */}
        <div className="flex justify-between">
          <div className="h-4 bg-gray-200 rounded w-20" />
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>
        
        {/* Description Skeleton */}
        <div className="space-y-2">
          <div className="h-3 bg-gray-200 rounded w-full" />
          <div className="h-3 bg-gray-200 rounded w-4/5" />
        </div>
        
        {/* Button Skeleton */}
        <div className="h-12 bg-gray-200 rounded-xl" />
      </div>
    </div>
  )
}

export default MovieCard