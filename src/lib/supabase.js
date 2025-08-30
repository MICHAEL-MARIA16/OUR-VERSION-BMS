import { createClient } from '@supabase/supabase-js'

// Replace these with your actual Supabase credentials
const supabaseUrl = 'https://your-project-id.supabase.co'
const supabaseAnonKey = 'your-anon-key-here'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// API functions for the BookMyShow clone
export const movieAPI = {
  // Get all movies
  async getMovies() {
    const { data, error } = await supabase
      .from('Movies')
      .select('*')
      .order('release_date', { ascending: false })
    
    if (error) throw error
    return data
  },

  // Get movie by ID with related shows
  async getMovieById(id) {
    const { data, error } = await supabase
      .from('Movies')
      .select(`
        *,
        Shows (
          id,
          showtime,
          price,
          available_seats,
          Theatres (
            id,
            name,
            location,
            city
          )
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  // Search movies
  async searchMovies(query) {
    const { data, error } = await supabase
      .from('Movies')
      .select('*')
      .or(`title.ilike.%${query}%,genre.ilike.%${query}%,language.ilike.%${query}%`)
    
    if (error) throw error
    return data
  }
}

export const theatreAPI = {
  // Get all theatres
  async getTheatres() {
    const { data, error } = await supabase
      .from('Theatres')
      .select('*')
      .order('city', { ascending: true })
    
    if (error) throw error
    return data
  },

  // Get theatres by city
  async getTheatresByCity(city) {
    const { data, error } = await supabase
      .from('Theatres')
      .select('*')
      .eq('city', city)
    
    if (error) throw error
    return data
  }
}

export const showAPI = {
  // Get shows for a movie
  async getShowsForMovie(movieId) {
    const { data, error } = await supabase
      .from('Shows')
      .select(`
        *,
        Theatres (
          id,
          name,
          location,
          city
        )
      `)
      .eq('movie_id', movieId)
      .gte('showtime', new Date().toISOString())
      .order('showtime', { ascending: true })
    
    if (error) throw error
    return data
  },

  // Get show by ID
  async getShowById(id) {
    const { data, error } = await supabase
      .from('Shows')
      .select(`
        *,
        Movies (
          id,
          title,
          poster_url,
          genre,
          language,
          duration
        ),
        Theatres (
          id,
          name,
          location,
          city
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }
}

export const bookingAPI = {
  // Create a new booking
  async createBooking(bookingData) {
    const { data, error } = await supabase
      .from('Bookings')
      .insert([bookingData])
      .select()
    
    if (error) throw error
    return data[0]
  },

  // Get booking by reference
  async getBookingByReference(reference) {
    const { data, error } = await supabase
      .from('Bookings')
      .select(`
        *,
        Shows (
          *,
          Movies (
            title,
            poster_url,
            genre,
            language
          ),
          Theatres (
            name,
            location,
            city
          )
        )
      `)
      .eq('booking_reference', reference)
      .single()
    
    if (error) throw error
    return data
  },

  // Update show available seats
  async updateShowSeats(showId, newAvailableSeats) {
    const { data, error } = await supabase
      .from('Shows')
      .update({ available_seats: newAvailableSeats })
      .eq('id', showId)
    
    if (error) throw error
    return data
  }
}

// Utility functions
export const utils = {
  // Generate seat layout
  generateSeatLayout(totalSeats = 100) {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
    const seatsPerRow = Math.ceil(totalSeats / rows.length)
    const layout = []
    
    for (let i = 0; i < rows.length; i++) {
      const row = []
      for (let j = 1; j <= seatsPerRow; j++) {
        if (layout.flat().length < totalSeats) {
          row.push({
            id: `${rows[i]}${j}`,
            row: rows[i],
            number: j,
            isAvailable: Math.random() > 0.3, // 70% seats available
            isSelected: false,
            price: i < 3 ? 300 : i < 7 ? 200 : 150 // Premium, Normal, Economy
          })
        }
      }
      if (row.length > 0) layout.push(row)
    }
    
    return layout
  },

  // Format currency
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  },

  // Format date and time
  formatDateTime(dateString) {
    return new Date(dateString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  },

  // Format date only
  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  },

  // Format time only
  formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit'
    })
  },

  // Get unique cities from theatres
  getUniqueCities(theatres) {
    return [...new Set(theatres.map(theatre => theatre.city))].sort()
  },

  // Group shows by date
  groupShowsByDate(shows) {
    const grouped = {}
    shows.forEach(show => {
      const date = new Date(show.showtime).toDateString()
      if (!grouped[date]) {
        grouped[date] = []
      }
      grouped[date].push(show)
    })
    return grouped
  }
}