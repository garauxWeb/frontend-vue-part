import { createI18n } from 'vue-i18n'
import en from '../locales/en.json'
import de from '../locales/de.json'
import it from '../locales/it.json'
import ru from '../locales/ru.json'

const messages = {
  en,
  de,
  it,
  ru
}

const i18n = createI18n({
  legacy: false,// enable compsition API
   globalInjection: true,
  locale: 'en',
  fallbackLocale: 'en',
  messages
})

export default  i18n
