import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom' 

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" })
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    // Send Login Request to Backend
    const response = await fetch("https://passop-amnz.onrender.com/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
    });

    const json = await response.json();

    if (json.success) {
        // Save the Token and redirect
        localStorage.setItem("token", json.token);
        navigate("/");
    } else {
        alert(json.message); 
    }
  }

  return (
    <div className='absolute inset-0 -z-10 h-full w-full bg-green-50 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]'>
        <div className="container mx-auto flex justify-center items-center h-[80vh]">
            <div className="bg-green-100 p-8 rounded-xl shadow-md border border-green-200 w-full max-w-md">
                <h2 className='font-bold text-2xl text-center mb-6 text-green-900'>Login to PassOP</h2>
                
                <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
                    <input 
                        value={form.username} 
                        onChange={handleChange} 
                        name='username' 
                        placeholder='Username' 
                        className='rounded-full border border-green-500 px-4 py-2' 
                        type="text" 
                    />
                    <input 
                        value={form.password} 
                        onChange={handleChange} 
                        name='password' 
                        placeholder='Password' 
                        className='rounded-full border border-green-500 px-4 py-2' 
                        type="password" 
                    />
                    
                    <button type="submit" className='bg-green-500 hover:bg-green-600 text-white rounded-full py-2 font-bold'>
                        Login
                    </button>
                </form>

                <p className='text-center mt-4'>
                    Don't have an account? <Link to="/signup" className='text-green-700 font-bold hover:underline'>Sign Up</Link>
                </p>
            </div>
        </div>
    </div>
  )
}

export default Login