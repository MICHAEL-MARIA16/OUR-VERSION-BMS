import React, { useState, useEffect } from 'react'
import { Calendar, Clock, MapPin, Filter, SortAsc } from 'lucide-react'
import { utils } from '../lib/supabase'

const ShowtimeGrid = ({ shows, onShowSelect, movieTitle }) => {
  const [filteredShows, setFilteredShows] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedCity, setSelectedCity] = useState('all')
  const [sortBy, setSortBy] = useState('time') // 'time', 'price', 'theatre'
  const [availableDates, setAvailableDates] = useState([])
  const [availableCities, setAvailableCities] = useState([])

  useEffect(() => {
    if (shows && shows.length > 0) {
      // Extract unique dates and cities
      const dates = [...new Set(shows.map(show => new Date(show.showtime).toDateString()))]
        .sort((a, b) => new Date(a) - new Date(b))
      
      const cities = ['all', ...new Set(shows.map(show => show.Theatres?.city).filter(Boolean))]
        .sort((a, b) => a === 'all' ? -1 : b === 'all' ? 1 : a.localeCompare(b))

      setAvailableDates(dates)
      setAvailableCities(cities)
      
      // Set default date to today or first available
      const today = new Date().toDateString()
      setSelectedDate(dates.includes(today) ? today : dates[0])
    }
  }, [shows])

  useEffect(() => {
    let filtered = shows || []

    // Filter by date
    if (selectedDate) {
      filtered = filtered.filter(show => 
        new Date(show.showtime).toDateString() === selectedDate
      )
    }

    // Filter by city
    if (selectedCity && selectedCity !== 'all') {
      filtered = filtered.filter(show => show.Theatres?.city === selectedCity)
    }

    // Sort shows
    filtered = filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price - b.price
        case 'theatre':
          return (a.Theatres?.name || '').localeCompare(b.Theatres?.name || '')
        case 'time':
        default:
          return new Date(a.showtime) - new Date(b.showtime)
      }
    })

    setFilteredShows(filtered)
  }, [shows, selectedDate, selectedCity, sortBy])

  const formatDateOption = (dateString) => {
    const date = new Date(dateString)
    const today = new Date()
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)

    if (date.toDateString() === today.toDateString()) {
      return { label: 'Today', subtitle: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return { label: 'Tomorrow', subtitle: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }
    } else {
      return { 
        label: date.toLocaleDateString('en-IN', { weekday: 'short' }), 
        subtitle: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      }
    }
  }

  const getAvailabilityStatus = (availableSeats, totalSeats = 100) => {
    const percentage = (availableSeats / totalSeats) * 100
    
    if (availableSeats === 0) {
      return { status: 'sold-out', color: 'text-red-600', bg: 'bg-red-100', label: 'Sold Out' }
    } else if (percentage < 20) {
      return { status: 'filling-fast', color: 'text-orange-600', bg: 'bg-orange-100', label: 'Filling Fast' }
    } else if (percentage < 50) {
      return { status: 'available', color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Available' }
    } else {
      return { status: 'good', color: 'text-green-600', bg: 'bg-green-100', label: 'Good Availability' }
    }
  }

  const isPastShow = (showtime) => {
    return new Date(showtime) < new Date()
  }

  if (!shows || shows.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">No Shows Available</h3>
        <p className="text-gray-500">Shows for {movieTitle} will be updated soon.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Select Show Times
        </h2>
        <div className="text-sm text-gray-500">
          {filteredShows.length} shows available
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="font-medium text-gray-700">Filters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-2 max-h-40 overflow-y-auto">
              {availableDates.map((date) => {
                const dateInfo = formatDateOption(date)
                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`p-3 rounded-lg border-2 text-left transition-all duration-200 ${
                      selectedDate === date
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <div className="font-semibold">{dateInfo.label}</div>
                    <div className="text-sm opacity-75">{dateInfo.subtitle}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* City Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none transition-colors"
            >
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city === 'all' ? 'All Cities' : city}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <div className="flex items-center gap-2">
              <SortAsc className="w-4 h-4 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 p-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none transition-colors"
              >
                <option value="time">Show Time</option>
                <option value="price">Price</option>
                <option value="theatre">Theatre Name</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Shows Grid */}
      <div className="grid gap-4">
        {filteredShows.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-2xl shadow-lg">
            <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No shows available for the selected filters.</p>
          </div>
        ) : (
          filteredShows.map((show) => {
            const availability = getAvailabilityStatus(show.available_seats)
            const isExpired = isPastShow(show.showtime)
            const isBookable = !isExpired && show.available_seats > 0

            return (
              <div
                key={show.id}
                className={`bg-white rounded-2xl shadow-lg p-6 transition-all duration-200 ${
                  isBookable ? 'hover:shadow-xl cursor-pointer' : 'opacity-60'
                }`}
                onClick={() => isBookable && onShowSelect(show)}
              >
                <div className="flex items-center justify-between">
                  {/* Theatre Info */}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {show.Theatres?.name || 'Theatre Name'}
                    </h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{show.Theatres?.location}, {show.Theatres?.city}</span>
                    </div>
                  </div>

                  {/* Show Details */}
                  <div className="text-right space-y-2">
                    <div className="flex items-center justify-end gap-4">
                      {/* Show Time */}
                      <div className="text-center">
                        <div className="flex items-center gap-1 text-gray-600 mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">Show Time</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {utils.formatTime(show.showtime)}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-center">
                        <div className="text-sm text-gray-600 mb-1">Price</div>
                        <div className="text-xl font-bold text-green-600">
                          {utils.formatCurrency(show.price)}
                        </div>
                      </div>

                      {/* Availability */}
                      <div className="text-center">
                        <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${availability.bg} ${availability.color}`}>
                          {availability.label}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {show.available_seats} seats left
                        </div>
                      </div>
                    </div>

                    {/* Book Button */}
                    {isBookable ? (
                      <button 
                        className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-pink-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                        onClick={(e) => {
                          e.stopPropagation()
                          onShowSelect(show)
                        }}
                      >
                        Select Seats
                      </button>
                    ) : (
                      <button 
                        disabled
                        className="bg-gray-300 text-gray-500 px-8 py-3 rounded-xl font-semibold cursor-not-allowed"
                      >
                        {isExpired ? 'Show Over' : 'Sold Out'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

// Loading skeleton for showtime grid
export const ShowtimeGridSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex justify-between items-center">
        <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse" />
        <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
      </div>

      {/* Filters skeleton */}
      <div className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/6 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i}>
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-12 bg-gray-200 rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      {/* Shows skeleton */}
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="flex-1">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
            <div className="flex gap-4">
              <div className="text-center">
                <div className="h-4 bg-gray-200 rounded w-16 mb-1" />
                <div className="h-8 bg-gray-200 rounded w-20" />
              </div>
              <div className="text-center">
                <div className="h-4 bg-gray-200 rounded w-12 mb-1" />
                <div className="h-6 bg-gray-200 rounded w-16" />
              </div>
              <div className="h-12 bg-gray-200 rounded-xl w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ShowtimeGrid