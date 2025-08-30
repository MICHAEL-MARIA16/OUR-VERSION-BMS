import React, { useState, useEffect } from 'react'
import { Monitor, Users, CreditCard, Info, Zap } from 'lucide-react'
import { utils } from '../lib/supabase'

const SeatSelection = ({ show, onSeatSelect, selectedSeats = [], maxSeats = 10 }) => {
  const [seatLayout, setSeatLayout] = useState([])
  const [currentSelectedSeats, setCurrentSelectedSeats] = useState(selectedSeats)
  const [seatTypes] = useState({
    premium: { label: 'Premium', price: 350, color: 'bg-purple-500', rows: ['A', 'B', 'C'] },
    normal: { label: 'Normal', price: 250, color: 'bg-blue-500', rows: ['D', 'E', 'F', 'G'] },
    economy: { label: 'Economy', price: 150, color: 'bg-green-500', rows: ['H', 'I', 'J'] }
  })

  useEffect(() => {
    // Generate seat layout based on show data
    generateSeatLayout()
  }, [show])

  useEffect(() => {
    // Notify parent component of seat changes
    const totalAmount = currentSelectedSeats.reduce((total, seat) => total + seat.price, 0)
    onSeatSelect(currentSelectedSeats, totalAmount)
  }, [currentSelectedSeats, onSeatSelect])

  const generateSeatLayout = () => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
    const seatsPerRow = 14
    const layout = []

    rows.forEach((rowLetter, rowIndex) => {
      const row = []
      
      for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
        const seatId = `${rowLetter}${seatNum}`
        
        // Determine seat type and price
        let seatType = 'economy'
        let price = 150
        
        if (seatTypes.premium.rows.includes(rowLetter)) {
          seatType = 'premium'
          price = show.price ? show.price + 100 : 350
        } else if (seatTypes.normal.rows.includes(rowLetter)) {
          seatType = 'normal' 
          price = show.price || 250
        }

        // Add aisle spacing (gaps after seats 3, 7, 11)
        const hasAisleAfter = [3, 7, 11].includes(seatNum)
        
        row.push({
          id: seatId,
          row: rowLetter,
          number: seatNum,
          type: seatType,
          price: price,
          isAvailable: Math.random() > 0.25, // 75% seats available
          isSelected: false,
          hasAisleAfter
        })
      }
      
      layout.push(row)
    })

    setSeatLayout(layout)
  }

  const handleSeatClick = (seat) => {
    if (!seat.isAvailable) return

    const isCurrentlySelected = currentSelectedSeats.some(s => s.id === seat.id)
    
    if (isCurrentlySelected) {
      // Remove seat
      setCurrentSelectedSeats(prev => prev.filter(s => s.id !== seat.id))
    } else {
      // Add seat (check max limit)
      if (currentSelectedSeats.length >= maxSeats) {
        alert(`You can select maximum ${maxSeats} seats`)
        return
      }
      
      setCurrentSelectedSeats(prev => [...prev, { ...seat, isSelected: true }])
    }
  }

  const getSeatClassName = (seat) => {
    const baseClasses = "w-8 h-8 rounded-lg border-2 transition-all duration-200 cursor-pointer flex items-center justify-center text-xs font-medium"
    
    if (!seat.isAvailable) {
      return `${baseClasses} bg-gray-300 border-gray-400 text-gray-600 cursor-not-allowed`
    }
    
    const isSelected = currentSelectedSeats.some(s => s.id === seat.id)
    
    if (isSelected) {
      return `${baseClasses} bg-red-500 border-red-600 text-white transform scale-110 shadow-lg`
    }
    
    // Available seats with type-based coloring
    switch (seat.type) {
      case 'premium':
        return `${baseClasses} bg-purple-100 border-purple-300 text-purple-700 hover:bg-purple-200 hover:scale-105 shadow-sm`
      case 'normal':
        return `${baseClasses} bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200 hover:scale-105 shadow-sm`
      case 'economy':
        return `${baseClasses} bg-green-100 border-green-300 text-green-700 hover:bg-green-200 hover:scale-105 shadow-sm`
      default:
        return `${baseClasses} bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 hover:scale-105`
    }
  }

  const getTotalAmount = () => {
    return currentSelectedSeats.reduce((total, seat) => total + seat.price, 0)
  }

  const getSeatTypeInfo = (type) => {
    return seatTypes[type] || { label: 'Standard', price: 200 }
  }

  return (
    <div className="space-y-6">
      {/* Screen */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-gray-800 text-white px-6 py-3 rounded-t-2xl">
          <Monitor className="w-5 h-5" />
          <span className="font-medium">SCREEN</span>
        </div>
        <div className="h-2 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 rounded-b-3xl mx-8"></div>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-2xl shadow-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-blue-500" />
          <span className="font-medium text-gray-700">Seat Legend</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {/* Seat Types */}
          {Object.entries(seatTypes).map(([type, info]) => (
            <div key={type} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-lg ${info.color.replace('500', '100')} border-2 ${info.color.replace('bg-', 'border-').replace('500', '300')}`}></div>
              <div>
                <div className="text-sm font-medium">{info.label}</div>
                <div className="text-xs text-gray-500">{utils.formatCurrency(info.price)}</div>
              </div>
            </div>
          ))}
          
          {/* Status indicators */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-red-500"></div>
            <span className="text-sm">Selected</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gray-300"></div>
            <span className="text-sm">Sold</span>
          </div>
        </div>
      </div>

      {/* Seat Layout */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="space-y-4">
          {seatLayout.map((row, rowIndex) => (
            <div key={rowIndex} className="flex items-center justify-center gap-1">
              {/* Row Label */}
              <div className="w-8 h-8 flex items-center justify-center font-bold text-gray-600 mr-4">
                {row[0]?.row}
              </div>

              {/* Seats */}
              <div className="flex gap-1">
                {row.map((seat, seatIndex) => (
                  <React.Fragment key={seat.id}>
                    <button
                      className={getSeatClassName(seat)}
                      onClick={() => handleSeatClick(seat)}
                      disabled={!seat.isAvailable}
                      title={`Seat ${seat.id} - ${utils.formatCurrency(seat.price)}`}
                    >
                      {seat.number}
                    </button>
                    
                    {/* Aisle spacing */}
                    {seat.hasAisleAfter && (
                      <div className="w-4"></div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Row Label (Right side) */}
              <div className="w-8 h-8 flex items-center justify-center font-bold text-gray-600 ml-4">
                {row[0]?.row}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selection Summary */}
      {currentSelectedSeats.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-green-500" />
            <span className="font-medium text-gray-700">Selected Seats</span>
          </div>

          <div className="space-y-4">
            {/* Selected seats list */}
            <div className="flex flex-wrap gap-2">
              {currentSelectedSeats.map((seat) => (
                <div key={seat.id} className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <span className="font-medium text-red-700">{seat.id}</span>
                  <span className="text-sm text-gray-600">{getSeatTypeInfo(seat.type).label}</span>
                  <span className="text-sm font-medium text-green-600">
                    {utils.formatCurrency(seat.price)}
                  </span>
                  <button
                    onClick={() => handleSeatClick(seat)}
                    className="text-red-500 hover:text-red-700 ml-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {/* Booking summary */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">
                  {currentSelectedSeats.length} seat{currentSelectedSeats.length !== 1 ? 's' : ''}
                </span>
                <span className="font-medium">
                  {utils.formatCurrency(getTotalAmount())}
                </span>
              </div>

              {/* Quick actions */}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setCurrentSelectedSeats([])}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Clear All
                </button>
                
                <div className="flex-1"></div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Zap className="w-4 h-4 text-orange-500" />
                  <span>Hold seats for 15 minutes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selection Instructions */}
      <div className="text-center text-sm text-gray-600 space-y-1">
        <p>💡 Click on available seats to select</p>
        <p>⏰ Selected seats will be held for 15 minutes</p>
        <p>🎫 Maximum {maxSeats} seats can be selected</p>
      </div>
    </div>
  )
}

// Loading skeleton for seat selection
export const SeatSelectionSkeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Screen skeleton */}
      <div className="text-center">
        <div className="h-12 bg-gray-200 rounded w-32 mx-auto mb-2" />
        <div className="h-2 bg-gray-200 rounded mx-8" />
      </div>

      {/* Legend skeleton */}
      <div className="bg-white rounded-2xl shadow-lg p-4">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-3" />
        <div className="grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-200 rounded-lg" />
              <div className="h-4 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
      </div>

      {/* Seat layout skeleton */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex justify-center gap-1">
              <div className="w-8 h-8 bg-gray-200 rounded mr-4" />
              {[...Array(14)].map((_, j) => (
                <div key={j} className="w-8 h-8 bg-gray-200 rounded-lg" />
              ))}
              <div className="w-8 h-8 bg-gray-200 rounded ml-4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SeatSelection