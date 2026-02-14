'use client'

import { motion } from 'framer-motion'
import { Plane, Ship, Truck, Boxes, BarChart3, Globe2 } from 'lucide-react'

const features = [
  {
    title: 'Air Freight',
    description: 'Expedited global shipping solutions for time-sensitive cargo. Real-time tracking from takeoff to landing.',
    icon: Plane,
    bgColor: 'bg-blue-500',
    textColor: 'text-blue-500',
  },
  {
    title: 'Ocean Freight',
    description: 'Cost-effective heavy cargo transport. Full container load (FCL) and less than container load (LCL) options.',
    icon: Ship,
    bgColor: 'bg-indigo-500',
    textColor: 'text-indigo-500',
  },
  {
    title: 'Road Transport',
    description: 'Flexible inland logistics network connecting major hubs. Efficient last-mile delivery solutions.',
    icon: Truck,
    bgColor: 'bg-teal-500',
    textColor: 'text-teal-500',
  },
  {
    title: 'Smart Warehousing',
    description: 'Strategically located distribution centers with automated inventory management and climate control.',
    icon: Boxes,
    bgColor: 'bg-amber-500',
    textColor: 'text-amber-500',
  },
  {
    title: 'Analytics & Reporting',
    description: 'Data-driven insights to optimize your supply chain. Monitor KPIs, costs, and efficiency in real-time.',
    icon: BarChart3,
    bgColor: 'bg-rose-500',
    textColor: 'text-rose-500',
  },
  {
    title: 'Global Supply Chain',
    description: 'End-to-end management from procurement to final delivery. Seamless customs clearance and documentation.',
    icon: Globe2,
    bgColor: 'bg-violet-500',
    textColor: 'text-violet-500',
  },
]

export function FeaturesSection() {
  return (
    <section id="services" className="py-24 bg-gray-50 dark:bg-gray-900/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Comprehensive Logistics Solutions
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            We combine decades of expertise with cutting-edge technology to deliver superior supply chain value.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-950 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className={`w-12 h-12 rounded-xl ${feature.bgColor} bg-opacity-10 dark:bg-opacity-20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className={`w-6 h-6 ${feature.textColor}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
