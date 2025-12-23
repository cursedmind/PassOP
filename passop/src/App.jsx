import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'

function App() {
    // 1. STATE: Added showPassword state back
    const [showPassword, setShowPassword] = useState(false)
    const [form, setForm] = useState({ site: "", username: "", password: "" })
    const [passwordArray, setPasswordArray] = useState([])

    const getPasswords = async () => {
        try {
            let req = await fetch("https://passop-amnz.onrender.com")
            let passwords = await req.json()
            setPasswordArray(passwords)
        } catch (error) {
            console.error("Error fetching passwords:", error)
        }
    }

    useEffect(() => {
        getPasswords()
    }, [])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const savePassword = async () => {
        if (form.site.length > 3 && form.username.length > 3 && form.password.length > 3) {
            const newId = Date.now();
            
            // Update UI immediately
            setPasswordArray([...passwordArray, { ...form, id: newId }])

            // Send to Backend
            await fetch("https://passop-amnz.onrender.com", {
                method: "POST", 
                headers: { "Content-Type": "application/json" }, 
                body: JSON.stringify({ ...form, id: newId })
            })

            // Reset Form
            setForm({ site: "", username: "", password: "" })
        } else {
            alert("Error: Fields must be longer than 3 characters")
        }
    }

    const deletePassword = async (id) => {
        if (confirm("Do you really want to delete this password?")) {
            setPasswordArray(passwordArray.filter(item => item.id !== id))
            await fetch("https://passop-amnz.onrender.com", {
                method: "DELETE", 
                headers: { "Content-Type": "application/json" }, 
                body: JSON.stringify({ id }) 
            })
        }
    }

    const copyText = (text) => {
        navigator.clipboard.writeText(text)
        alert("Copied to clipboard!")
    }

    return (
        <>
            <Navbar />
            <div className="md:mycontainer min-h-[88vh] p-4 max-w-4xl mx-auto">
                <h1 className='text-4xl font-bold text-center'>
                    <span className='text-green-500'> &lt;</span>Pass<span className='text-green-500'>OP/&gt;</span>
                </h1>
                <p className='text-green-900 text-lg text-center'>Your own Password Manager</p>

                <div className="flex flex-col p-4 text-black gap-8 items-center">
                    <input value={form.site} onChange={handleChange} name='site' placeholder='Enter website URL' className='rounded-full border border-green-500 w-full p-4 py-1' type="text" />
                    
                    <div className="flex flex-col md:flex-row w-full justify-between gap-8">
                        <input value={form.username} onChange={handleChange} name='username' placeholder='Enter Username' className='rounded-full border border-green-500 w-full p-4 py-1' type="text" />
                        
                        {/* 2. FIXED: Password Input with Eye Icon */}
                        <div className="relative w-full">
                            <input 
                                value={form.password} 
                                onChange={handleChange} 
                                name='password' 
                                placeholder='Enter Password' 
                                className='rounded-full border border-green-500 w-full p-4 py-1' 
                                type={showPassword ? "text" : "password"} 
                            />
                            <span 
                                className='absolute right-[3px] top-[4px] cursor-pointer' 
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {/* NEW WORKING CODE */}
{showPassword ? "🙈" : "👁️"}
                            </span>
                        </div>
                    </div>

                    <button onClick={savePassword} className='flex justify-center items-center gap-2 bg-green-400 hover:bg-green-300 rounded-full px-8 py-2 w-fit border border-green-900 font-bold'>
                        Save Password
                    </button>
                </div>

                <div className="passwords mt-5">
                    <h2 className='font-bold text-2xl py-4'>Your Passwords</h2>
                    {passwordArray.length === 0 && <div>No passwords saved yet</div>}
                    {passwordArray.length !== 0 && <table className="table-auto w-full rounded-md overflow-hidden mb-10">
                        <thead className='bg-green-800 text-white'>
                            <tr>
                                <th className='py-2'>Site</th>
                                <th className='py-2'>Username</th>
                                <th className='py-2'>Password</th>
                                <th className='py-2'>Actions</th>
                            </tr>
                        </thead>
                        <tbody className='bg-green-100'>
                            {passwordArray.map((item) => {
                                return <tr key={item.id}>
                                    <td className='py-2 border border-white text-center'>
                                        <div className='flex items-center justify-center '>
                                            <a href={item.site} target='_blank' rel="noreferrer">{item.site}</a>
                                            <div className='cursor-pointer ml-2' onClick={() => { copyText(item.site) }}>📋</div>
                                        </div>
                                    </td>
                                    <td className='py-2 border border-white text-center'>
                                        <div className='flex items-center justify-center '>
                                            <span>{item.username}</span>
                                            <div className='cursor-pointer ml-2' onClick={() => { copyText(item.username) }}>📋</div>
                                        </div>
                                    </td>
                                    {/* 3. FIXED: Masking logic in the table */}
                                    <td className='py-2 border border-white text-center'>
                                        <div className='flex items-center justify-center '>
                                            <span>{"*".repeat(item.password.length)}</span>
                                            <div className='cursor-pointer ml-2' onClick={() => { copyText(item.password) }}>📋</div>
                                        </div>
                                    </td>
                                    <td className='justify-center py-2 border border-white text-center'>
                                        <span className='cursor-pointer mx-1' onClick={() => { deletePassword(item.id) }}>
                                            🗑️
                                        </span>
                                    </td>
                                </tr>
                            })}
                        </tbody>
                    </table>}
                </div>
            </div>
        </>
    )
}

export default App