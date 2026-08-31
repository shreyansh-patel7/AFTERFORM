import { CartProvider } from './lib/cart'
import { UiProvider } from './lib/ui'
import { Backdrop } from './components/Backdrop'
import { Nav } from './components/Nav'
import { Film } from './components/Film'
import { Shop } from './components/Shop'
import { Collection } from './components/Collection'
import { Lookbook } from './components/Lookbook'
import { Story } from './components/Story'
import { Footer } from './components/Footer'
import { Overlays } from './components/Overlays'

export function App() {
  return (
    <CartProvider>
      <UiProvider>
        <Backdrop />
        <Nav />
        <main>
          <Film />
          <Shop />
          <Collection />
          <Lookbook />
          <Story />
        </main>
        <Footer />
        <Overlays />
      </UiProvider>
    </CartProvider>
  )
}
