import Card from '@/components/card'
import ModeToggle from '@/components/mode-toggle'

function page() {
  return (
    <div className='relative min-h-screen flex items-center justify-center'>
      <div className='fixed right-5 top-5 z-10'>
        <ModeToggle />
      </div>
      <Card />
    </div>
  )
}

export default page
