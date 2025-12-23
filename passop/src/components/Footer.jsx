import React from 'react'

const Footer = () => {
  return (
    <div className='bg-slate-800 text-white flex flex-col justify-center items-center w-full fixed bottom-0 p-2'>
        <div className="logo font-bold text-white text-lg">
            <span className='text-green-500'> &lt;</span>
            <span>Pass</span><span className='text-green-500'>OP/&gt;</span>
        </div>
        <div className='flex justify-center items-center text-sm'> 
            Created with ❤️ by You
        </div>
    </div>
  )
}

export default Footer