import React, { useState, useEffect } from 'react'
import { MapPin, Clock, Users, Ticket } from 'lucide-react'
import { utils } from '../lib/supabase'

const TheatreList = ({ shows, onShowSelect, selectedCity }) => {
  const [groupedShows, setGroupedShows] = useState({})
  const [selectedDate, setSelectedDate] = useState('')
  const [availableDates, setAvailableDates] = useState([])

  useEffect(() => {
    if (shows && shows.length > 0) {
      // Group shows by date and theatre
      const grouped = {}
      const dates = new Set()

      shows.forEach(show => {
        const date = new Date(show.showtime).toDateString()
        dates.add(date)
        
        if (!grouped[date]) {
          grouped[date] = {}
        }
        
        const theatreId = show.Theatres.id
        if (!grouped[date][theatreId]) {
          grouped[date][theatreId] = {
            theatre: show.Theatres,
            shows: []
          }
        }
        
        grouped[date][theatreId].shows.push(show)
      })

      setGroupedShows(grouped)
      
      // Set available dates
      const sortedDates = Array.from(dates).sort((a, b) => new Date(a) - new Date(b))
      setAvailableDates(sortedDates)
      
      // Set first available date as selected
      if (sortedDates.length > 0 && !selectedDate) {
        setSelectedDate(sortedDates[0])
      }
    }
  }, [shows])

  const formatDateTab = (dateString) => {
    const date = new Date(dateString)
    const today = new Date()
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    } else {
      return date.toLocaleDateString('en-IN', { 
        weekday: 'short', 
        day: 'numeric',
        month: 'short'
      })
    }
  }

  const getShowTimeStatus = (showtime) => {
    const now = new Date()
    const showDate = new Date(showtime)
    const timeDiff = showDate - now

    if (timeDiff < 0) {
      return { status: 'past', label: 'Show Over' }
    } else if (timeDiff < 30 * 60 * 1000) { // 30 minutes
      return { status: 'soon', label: 'Filling Fast' }
    } else {
      return { status: 'available', label: 'Available' }
    }
  }

  if (!shows || shows.length === 0) {
    return (
      <div className="text-center py-12">
        <Ticket className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">No Shows Available</h3>
        <p className="text-gray-500">Shows will be updated soon. Please check back later.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Date Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {availableDates.map((date) => (
          <button
            key={date}
            onClick={() => setSelectedDate(date)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap font-medium transition-all duration-200 ${
              selectedDate === date
                ? 'bg-red-500 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {formatDateTab(date)}
          </button>
        ))}
      </div>

      {/* Theatre Shows */}
      {selectedDate && groupedShows[selectedDate] && (
        <div className="space-y-4">
          {Object.values(groupedShows[selectedDate]).map(({ theatre, shows }) => (
            <div key={theatre.id} className="bg-white rounded-2xl shadow-lg p-6">
              {/* Theatre Header */}
              <div className="flex items-start justify-between mb-4 pb-4 border-b">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {theatre.name}
                  </h3>
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{theatre.location}, {theatre.city}</span>
                  </div>
                  <div className="flex items-center text-gray-500">
                    <Users className="w-4 h-4 mr-1" />
                    <span className="text-sm">{theatre.total_seats || 100} seats</span>
                  </div>
                </div>
              </div>

              {/* Show Times */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Show Times</span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {shows
                    .sort((a, b) => new Date(a.showtime) - new Date(b.showtime))
                    .map((show) => {
                      const timeStatus = getShowTimeStatus(show.showtime)
                      const isDisabled = timeStatus.status === 'past' || show.available_seats === 0

                      return (
                        <button
                          key={show.id}
                          onClick={() => !isDisabled && onShowSelect(show)}
                          disabled={isDisabled}
                          className={`relative px-4 py-3 rounded-xl border-2 transition-all duration-200 min-w-[120px] ${
                            isDisabled
                              ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-white border-gray-200 text-gray-900 hover:border-red-500 hover:bg-red-50 hover:scale-105 shadow-md hover:shadow-lg'
                          }`}
                        >
                          <div className="text-center">
                            <div className="text-lg font-bold">
                              {utils.formatTime(show.showtime)}
                            </div>
                            <div className="text-xs mt-1">
                              {utils.formatCurrency(show.price)}
                            </div>
                            <div className={`text-xs mt-1 ${
                              timeStatus.status === 'soon' ? 'text-orange-600' :
                              timeStatus.status === 'past' ? 'text-gray-500' :
                              'text-green-600'
                            }`}>
                              {show.available_seats === 0 ? 'Sold Out' : 
                               `${show.available_seats} left`}
                            </div>
                          </div>

                          {/* Status indicator */}
                          {timeStatus.status === 'soon' && !isDisabled && (
                            <div className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                              Filling Fast!
                            </div>
                          )}
                        </button>
                      )
                    })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Loading skeleton for theatre list
export const TheatreListSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Date tabs skeleton */}
      <div className="flex gap-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-10 w-20 bg-gray-200 rounded-lg animate-pulse" />
        ))}
      </div>

      {/* Theatre cards skeleton */}
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
          {/* Theatre header skeleton */}
          <div className="mb-4 pb-4 border-b">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/4" />
          </div>

          {/* Show times skeleton */}
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/6" />
            <div className="flex gap-3">
              {[...Array(4)].map((_, j) => (
                <div key={j} className="h-16 w-24 bg-gray-200 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TheatreList