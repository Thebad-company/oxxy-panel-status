import React from 'react';
import { motion } from 'framer-motion';

const TESTIMONIALS = [
  {
    text: "My work place did not take care of my expenses when I got pregnant. My friend suggested me to get Oxxy health plan as it works on every test, surgery & treatment. My daughter is now 2 years old and I am so happy that I used Oxxy.",
    name: "SHABANA PARVEEN, 28",
    location: "Kolkatta, West Bengal"
  },
  {
    text: "Hamare gaon mein koi chi achchee aur sasti medical service nahi hai. Oxxy ki vajah se hum ab shaher ke bade hospital mein jaa sakte hain. Medicine phi ghar par hi aa jaati hain. Oxxy ko dil se dhanyavaad.",
    name: "MOHD. AKRAM, 23",
    location: "Gaya, Bihar"
  },
  {
    text: "My parents were not covered by any insurance. Got Oxxy for them as there is no limit for medical expenditure. I am so glad that I did. Now I get every healthcare services of doctors, nurses and attendants sitting at home. My parents are so happy.",
    name: "SANDHYA JOLLY, 38",
    location: "New Delhi, Delhi"
  },
  {
    text: "My mom had cancer stage 4. No body was willing to support. Oxxy was a big help. Saved a lot of money at the time when needed. Works on medicines too. Thank god my mom is out of danger now.",
    name: "SUPARNA MALIK, 52",
    location: "Noida, Uttar Pradesh"
  }
];

const TestimonialSection = () => {
  return (
    <section id="testimonials" className="py-24 bg-gradient-to-b from-emerald-50/30 to-white relative z-10 border-t border-gray-50">
      <div className="container mx-auto px-6 md:px-12 max-w-7xl">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span className="text-[#10B981] font-bold tracking-wider uppercase text-sm mb-4 block">Testimonials</span>
          <h2 className="font-heading text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
            Trusted by Millions Across India
          </h2>
          <p className="text-gray-500 text-lg">
            Hear directly from the people who have experienced the difference in affordable healthcare with Oxxy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {TESTIMONIALS.map((testimonial, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-emerald-50 flex flex-col items-center text-center justify-between"
            >
              <div className="mb-8">
                <svg className="w-10 h-10 text-emerald-200 mx-auto mb-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                </svg>
                <p className="text-gray-600 text-lg leading-relaxed italic">
                  "{testimonial.text}"
                </p>
              </div>
              
              <div className="flex flex-col items-center">
                <h4 className="font-heading font-bold text-[#10B981] uppercase tracking-wide text-lg mb-1">
                  {testimonial.name}
                </h4>
                <span className="text-orange-500 font-medium">
                  {testimonial.location}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection;
