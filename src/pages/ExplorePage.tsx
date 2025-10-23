import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import PostGrid from '../components/PostGrid';
import { Compass, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface Location {
  name: string;
  image: string;
}

const ExplorePage = () => {
  const [popularLocations, setPopularLocations] = useState<Location[]>([
    {
      name: 'Manali, Himachal Pradesh, India',
      image: 'https://images.pexels.com/photos/19153163/pexels-photo-19153163.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Bali, Indonesia',
      image: 'https://images.pexels.com/photos/2166553/pexels-photo-2166553.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Santorini, Greece',
      image: 'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Kyoto, Japan',
      image: 'https://images.pexels.com/photos/32951139/pexels-photo-32951139.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Paris, France',
      image: 'https://images.pexels.com/photos/2618795/pexels-photo-2618795.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Maldives',
      image: 'https://images.pexels.com/photos/1287460/pexels-photo-1287460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Iceland',
      image: 'https://images.pexels.com/photos/1009136/pexels-photo-1009136.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Dubai, UAE',
      image: 'https://images.pexels.com/photos/32932476/pexels-photo-32932476.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'New York, USA',
      image: 'https://images.pexels.com/photos/3586966/pexels-photo-3586966.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Rome, Italy',
      image: 'https://images.pexels.com/photos/2064827/pexels-photo-2064827.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Bangkok, Thailand',
      image: 'https://images.pexels.com/photos/11104877/pexels-photo-11104877.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'London, UK',
      image: 'https://images.pexels.com/photos/32951978/pexels-photo-32951978.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Sydney, Australia',
      image: 'https://images.pexels.com/photos/995765/pexels-photo-995765.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Marrakech, Morocco',
      image: 'https://images.pexels.com/photos/1253752/pexels-photo-1253752.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Cape Town, South Africa',
      image: 'https://images.pexels.com/photos/6790327/pexels-photo-6790327.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    },
    {
      name: 'Petra, Jordan',
      image: 'https://images.pexels.com/photos/720254/pexels-photo-720254.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
    }
  ]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollButtons);
      window.addEventListener('resize', checkScrollButtons);
      return () => {
        container.removeEventListener('scroll', checkScrollButtons);
        window.removeEventListener('resize', checkScrollButtons);
      };
    }
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const cardWidth = 320; // Width of one card
      const gap = 24; // Gap between cards (space-x-6 = 1.5rem = 24px)
      const scrollAmount = cardWidth + gap;
      
      const currentScrollLeft = scrollContainerRef.current.scrollLeft;
      const newScrollLeft = direction === 'left' 
        ? currentScrollLeft - scrollAmount
        : currentScrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Header */}
      <div className="bg-teal-600 text-white py-12 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Explore Amazing Destinations</h1>
            <p className="text-lg md:text-xl opacity-90 mb-8">
              Discover travel stories from around the world
            </p>
          </motion.div>
        </div>
      </div>
      
      {/* Popular Destinations Carousel */}
      <div className="py-12 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Popular Destinations</h2>
            
            {/* Desktop Navigation Arrows */}
            <div className="hidden md:flex space-x-2">
              <button
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                className={`p-2 rounded-full border transition-all duration-300 ${
                  canScrollLeft 
                    ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow-md' 
                    : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                className={`p-2 rounded-full border transition-all duration-300 ${
                  canScrollRight 
                    ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow-md' 
                    : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                aria-label="Scroll right"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Carousel Container */}
          <div className="relative">
            <div
              ref={scrollContainerRef}
              className="flex space-x-6 overflow-x-auto scrollbar-hide pb-4"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch'
              }}
            >
              {popularLocations.map((location, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="flex-none w-80 relative rounded-xl overflow-hidden h-64 cursor-pointer group shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <img 
                    src={location.image} 
                    alt={location.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center text-white">
                      <MapPin className="h-5 w-5 mr-2 flex-shrink-0" />
                      <h3 className="text-lg font-semibold">{location.name}</h3>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {/* Mobile Navigation Arrows */}
            <div className="md:hidden flex justify-center space-x-4 mt-6">
              <button
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                className={`p-3 rounded-full border transition-all duration-300 ${
                  canScrollLeft 
                    ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 shadow-md active:scale-95' 
                    : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                className={`p-3 rounded-full border transition-all duration-300 ${
                  canScrollRight 
                    ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 shadow-md active:scale-95' 
                    : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                aria-label="Scroll right"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          </div>
          
          {/* Scroll Indicator */}
          <div className="flex justify-center mt-4">
            <div className="text-sm text-gray-500 flex items-center">
              <span className="hidden sm:inline">Swipe or use arrows to explore more destinations</span>
              <span className="sm:hidden">Swipe to explore more destinations</span>
              <Compass className="h-4 w-4 ml-2" />
            </div>
          </div>
        </div>
      </div>
      
      {/* All Stories Section */}
      <div className="py-8 px-4 bg-gray-100">
        <PostGrid 
          tile="All Stories" 
          endpoint="/api/posts"
          showSearch={true}
          emptyMessage="No posts found."
        />
      </div>
    </div>
  );
};

export default ExplorePage;