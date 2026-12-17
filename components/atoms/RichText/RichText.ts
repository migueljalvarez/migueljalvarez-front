import { defineComponent, h, type PropType } from 'vue'
import { parseBold } from '../../../utils/richText.ts'

/** Texto con negrita `**así**`. Todo se pinta como texto (nunca `v-html`): el HTML escrito queda literal.
 *  La negrita usa peso 600 y la tinta de marca, para destacar sobre el gris del párrafo. */
export default defineComponent({
  name: 'RichText',
  props: { text: { type: String as PropType<string>, default: '' } },
  setup(props) {
    return () =>
      parseBold(props.text).map(segment =>
        segment.bold
          ? h('strong', { class: 'font-semibold text-brand-ink' }, segment.text)
          : segment.text
      )
  }
})
