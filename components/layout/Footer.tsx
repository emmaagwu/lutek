import Link from 'next/link'
import { Facebook, Twitter, Linkedin, Instagram, MapPin, Mail, Phone } from 'lucide-react'
import Image from 'next/image'

export function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="relative w-8 h-8 overflow-hidden rounded-lg">
                <Image
                  src="/images/LUTEK.png"
                  alt="Lutek Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">LUTEK</span>
            </Link>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              Global logistics and supply chain solutions provider. Delivering efficiency, reliability, and innovation since 2003.
            </p>
            <div className="flex gap-4 pt-2">
              {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Services</h3>
            <ul className="space-y-3">
              {['Air Freight', 'Ocean Freight', 'Warehousing', 'Road Transport', 'Supply Chain Mgmt'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Company</h3>
            <ul className="space-y-3">
              {['About Us', 'Global Locations', 'Careers', 'Latest News', 'Contact'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span>Global Headquarters<br />Lagos, Nigeria</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                <a href="mailto:info@lutekcontinental.com.ng" className="hover:text-blue-600 transition-colors">info@lutekcontinental.com.ng</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <Phone className="w-5 h-5 text-blue-600 shrink-0" />
                <a href="tel:+2348000000000" className="hover:text-blue-600 transition-colors">+234 (0) 800 000 0000</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500 dark:text-gray-500">
            © {new Date().getFullYear()} Lutek Continental Services. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900 dark:hover:text-gray-300">Privacy Policy</Link>
            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900 dark:hover:text-gray-300">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
