import React from "react";
import CEO from "../../assests/images/shrijan.png"
import rishav from "../../assests/images/rishav.png"
import sparsha from "../../assests/images/sparsha.png"
import ritesh from "../../assests/images/ritesh.png"
import sujal from "../../assests/images/sujal.png"
import jenish from "../../assests/images/jenish.png"
import pratik from "../../assests/images/pratik.png"
const About = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h2 className="text-3xl font-bold text-center mb-8">About Electro hub</h2>
      
      <div className="bg-white rounded-xl shadow-md p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <img 
              src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&q=80" 
              alt="Our Tech Store" 
              className="w-full h-auto rounded-lg object-cover"
            />
          </div>
          
          <div className="md:w-2/3">
            <h3 className="text-xl font-semibold mb-4">Our Story</h3>
            <p className="text-gray-600 mb-4">
              Founded in 2023 By our CEO Shrijan Giri, Electro hub started as a small passion project for tech enthusiasts. 
              Today, we've grown into a trusted destination for the latest and greatest in technology.
            </p>
            
            <h3 className="text-xl font-semibold mb-4">Our Mission</h3>
            <p className="text-gray-600 mb-4">
              To make cutting-edge technology accessible to everyone with competitive prices, 
              expert advice, and exceptional customer service.
            </p>
            
            <h3 className="text-xl font-semibold mb-4">Why Choose Us?</h3>
            <ul className="text-gray-600 space-y-2">
              <li className="flex items-start">
                <svg className="h-5 w-5 text-blue-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Authentic products from leading brands</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-blue-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Fast and reliable shipping</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-blue-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>30-day return policy</span>
              </li>
              <li className="flex items-start">
                <svg className="h-5 w-5 text-blue-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Knowledgeable support team</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="mt-12 text-center">
        <h3 className="text-2xl font-semibold mb-4">Meet The Team</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { name: "Shrijan Giri", role: "Founder & CEO", img: CEO },
            { name: "Rishav Paudel", role: "Tech Expert", img: rishav},
            { name: "Sparsha Poudel", role: "Customer Support", img: sparsha  },
            { name: "Ritesh Pathak", role: "Marketing", img: ritesh },
            { name: "Sujal Acharya", role: "market analyst", img: sujal},
            { name: "Jenish Pun magar", role: "Sales", img: jenish },
             { name: "Pratik Prasai", role: "Customer support for kids", img: pratik },
          ].map((person, index) => (
            <div key={index} className="bg-white p-4 rounded-lg shadow-sm">
              <img src={person.img} alt={person.name} className="w-24 h-24 rounded-full mx-auto mb-3 object-cover" />
              <h4 className="font-semibold">{person.name}</h4>
              <p className="text-sm text-gray-500">{person.role}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;