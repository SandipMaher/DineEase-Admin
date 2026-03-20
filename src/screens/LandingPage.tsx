// frontend-admin/src/screens/LandingPage.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Sticky navbar background on scroll
    const handleScroll = () => {
      const navbar = document.getElementById('navbar');
      if (window.scrollY > 20) {
        navbar?.classList.add('bg-white/90', 'backdrop-blur-md', 'shadow-sm');
        navbar?.classList.remove('bg-transparent');
      } else {
        navbar?.classList.remove('bg-white/90', 'backdrop-blur-md', 'shadow-sm');
        navbar?.classList.add('bg-transparent');
      }
    };

    // Intersection Observer for reveal animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-10');
          }
        });
      },
      { threshold: 0.15 }
    );

    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach(el => observer.observe(el));

    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const handleGetStarted = () => {
    navigate('/admin/register');
  };

  const handleLogin = () => {
    navigate('/admin/login');
  };

  return (
    <div className="font-sans">
      {/* Navbar */}
      <nav id="navbar" className="fixed top-0 w-full z-50 transition-all duration-300 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-green-600">
              DineEase<span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full ml-1">AR</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-700 hover:text-green-600 transition">Features</a>
              <a href="#pricing" className="text-gray-700 hover:text-green-600 transition">Pricing</a>
              <a href="#demo" className="text-gray-700 hover:text-green-600 transition">Demo</a>
            </div>
            <div className="hidden md:flex gap-3">
              <button 
                onClick={handleLogin}
                className="px-5 py-2 border border-gray-300 rounded-full hover:border-green-500 hover:bg-green-50 transition"
              >
                Login
              </button>
              <button 
                onClick={handleGetStarted}
                className="px-5 py-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition shadow-md"
              >
                Get Started
              </button>
            </div>
            <button className="md:hidden text-2xl text-gray-700">
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Run Your Restaurant Smarter
                <br />
                with <span className="text-green-600 bg-green-50 px-2 inline-block">AR Menu Experience</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-lg">
                Manage orders, tables, UPI payments & bills — plus bring dishes to life with Augmented Reality menus. One dashboard, endless possibilities.
              </p>
              <div className="flex gap-4 flex-wrap">
                <button 
                  onClick={handleGetStarted}
                  className="px-8 py-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition shadow-lg text-lg"
                >
                  Get Started Free
                </button>
                <button className="px-8 py-3 border border-gray-300 rounded-full hover:border-green-500 hover:bg-green-50 transition text-lg">
                  Watch Demo <i className="fas fa-play ml-2"></i>
                </button>
              </div>
            </div>
            <div className="flex-1">
              <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 shadow-2xl border border-green-200">
                <div className="absolute -top-3 right-6 bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  <i className="fas fa-vr-cardboard mr-1"></i> AR Preview
                </div>
                <div className="bg-black rounded-3xl p-3">
                  <div className="bg-gray-900 rounded-2xl p-5 bg-[radial-gradient(circle_at_20%_30%,rgba(34,197,94,0.15)_2%,transparent_2.5%)] bg-[length:28px_28px]">
                    <div className="flex gap-3 justify-center flex-wrap">
                      <div className="bg-white/90 rounded-2xl p-3 backdrop-blur">
                        <i className="fas fa-hamburger text-2xl"></i> Burger • 3D view
                      </div>
                      <div className="bg-white/90 rounded-2xl p-3 backdrop-blur">
                        <i className="fas fa-mug-hot text-2xl"></i> Coffee AR
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-3 bg-black/50 rounded-full px-4 py-2 text-white text-sm">
                      <span><i className="fas fa-qrcode mr-1"></i> Scan QR → AR Menu</span>
                      <span><i className="fas fa-rupee-sign mr-1"></i> ₹349</span>
                    </div>
                    <p className="text-green-200 text-xs text-center mt-3">
                      Point camera at table → interactive 3D dish preview
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            All-in-one SaaS with immersive AR menus
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: "fa-camera-retro", title: "AR Menu Ordering", desc: "Customers view 3D dish models via phone camera — interactive & engaging." },
              { icon: "fa-bolt", title: "Real-time Order Mgmt", desc: "Orders from AR/QR flow directly to kitchen KOT." },
              { icon: "fa-chair", title: "Table Management", desc: "Visual floor plan, live reservation sync & QR on each table." },
              { icon: "fa-file-invoice-dollar", title: "Instant Bill Generation", desc: "Split bills, share via WhatsApp, print — 2 seconds." },
              { icon: "fa-qrcode", title: "UPI QR Payment on Bill", desc: "Dynamic UPI QR with order total — pay via PhonePe, GPay, Paytm." },
              { icon: "fa-chart-simple", title: "Order History & Analytics", desc: "Track best dishes, AR engagement, revenue trends." }
            ].map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition-all hover:-translate-y-1 reveal opacity-0 translate-y-10">
                <div className="bg-green-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                  <i className={`fas ${feature.icon} text-3xl text-green-600`}></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            From AR discovery to payment in 3 steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { number: "1", title: "Setup AR Menu", desc: "Upload dish images / 3D models, set prices, assign QR." },
              { number: "2", title: "Scan & Explore in AR", desc: "Customers scan table QR → see dishes in augmented reality." },
              { number: "3", title: "Manage & Get Paid", desc: "Orders update live, accept UPI on bill — seamless." }
            ].map((step, index) => (
              <div key={index} className="text-center reveal opacity-0 translate-y-10">
                <div className="w-20 h-20 bg-green-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 px-4 reveal opacity-0 translate-y-10">
        <div className="max-w-7xl mx-auto bg-gray-50 rounded-2xl py-12 px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-green-600">520+</div>
              <div className="text-gray-600 mt-2">Restaurants</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600">12K+</div>
              <div className="text-gray-600 mt-2">Orders Processed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600">99.9%</div>
              <div className="text-gray-600 mt-2">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Loved by restaurateurs across India
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Aditya Wagh", restaurant: "Khana Khajana, Abhona", quote: "AR menu boosted our appetizer sales by 35% — customers love seeing dishes in 3D before ordering!" },
              { name: "Sandip Rajput", restaurant: "Sandip Restaurant, Chhatrapati Sambhajinagar", quote: "UPI QR on bill & real-time orders made our staff super efficient. No more billing queues." },
              { name: "Ayush Vispute", restaurant: "Kerala Kitchen, Kochi", quote: "The analytics dashboard shows exactly which AR dish gets more attention — brilliant tool." }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition reveal opacity-0 translate-y-10">
                <i className="fas fa-quote-right text-3xl text-green-600 mb-4"></i>
                <p className="text-gray-700 mb-6">"{testimonial.quote}"</p>
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-green-600 text-sm">{testimonial.restaurant}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-20 px-4 reveal opacity-0 translate-y-10">
        <div className="max-w-7xl mx-auto bg-green-600 rounded-3xl py-16 px-8 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Bring your menu to life with AR</h2>
          <p className="text-xl mb-8">Join modern Indian restaurants using DineEase AR + all-in-one management.</p>
          <button onClick={handleGetStarted} className="px-8 py-3 bg-white text-green-600 rounded-full hover:bg-gray-100 transition text-lg font-semibold shadow-lg">
            Start managing today →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 py-12 px-4 border-t">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="text-2xl font-bold text-green-600 mb-4">DineEase<span className="text-sm">AR</span></div>
              <p className="text-gray-600">Restaurant OS with Augmented Reality menus.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="text-gray-600 hover:text-green-600">Features</a></li>
                <li><a href="#pricing" className="text-gray-600 hover:text-green-600">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-green-600">Demo</a></li>
                <li><a href="#" className="text-gray-600 hover:text-green-600">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-green-600">Privacy</a></li>
                <li><a href="#" className="text-gray-600 hover:text-green-600">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="flex justify-between items-center flex-wrap gap-4 pt-8 border-t">
            <div className="flex gap-4">
              <i className="fab fa-instagram text-2xl text-gray-600 hover:text-green-600 cursor-pointer"></i>
              <i className="fab fa-twitter text-2xl text-gray-600 hover:text-green-600 cursor-pointer"></i>
              <i className="fab fa-linkedin text-2xl text-gray-600 hover:text-green-600 cursor-pointer"></i>
            </div>
            <div className="text-gray-500 text-sm">
              © 2025 DineEase AR — Indian SaaS for the future of dining.
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        .reveal {
          transition: all 0.7s ease;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;