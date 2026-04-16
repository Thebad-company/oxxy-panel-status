import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 py-16 mt-20">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <img src="/oxxy_logo.png" alt="Oxxy" className="h-8 w-auto object-contain" />

            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              India's largest healthcare network. Cut your medical bills instantly and experience premium wellness solutions with guaranteed savings.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-bold text-gray-900 mb-4">Company</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">About Us</a></li>
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">Leadership</a></li>
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">Careers</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-gray-900 mb-4">Services</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">Medical Bill Reduction</a></li>
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">OPD & IPD Discounts</a></li>
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">Health Checkups</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-gray-900 mb-4">Support</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">FAQs</a></li>
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">Contact Info</a></li>
              <li><a href="#" className="text-gray-500 hover:text-[#10B981] text-sm transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Oxxy.in. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span>Healthcare</span>
            <span>•</span>
            <span>Discounts</span>
            <span>•</span>
            <span>Savings</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
