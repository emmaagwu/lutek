'use client'

import { motion } from 'framer-motion'

const stats = [
  { label: 'Years of Experience', value: '20+' },
  { label: 'Global Offices', value: '15' },
  { label: 'Shipments Handled', value: '10k+' },
  { label: 'Customer Satisfaction', value: '98%' },
]

export function StatsSection() {
  return (
    <section className="py-20 bg-blue-600 dark:bg-blue-900 overflow-hidden relative">
      <div className="absolute inset-0 bg-[url('/images/warehouse.jpg')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="p-6"
            >
              <h3 className="text-4xl md:text-5xl font-extrabold text-white mb-2 tracking-tight">
                {stat.value}
              </h3>
              <p className="text-blue-100 font-medium uppercase text-sm tracking-wider">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
