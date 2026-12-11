import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: '个人学习笔记',
  description: '体系化沉淀嵌入式、软件与计算机技术学习笔记',
  base: '/learning-notes/',
  cleanUrls: true,
  lastUpdated: true,

  markdown: {
    math: true,
    config(md) {
      md.core.ruler.push('doc_figure_caption', (state) => {
        const tokens = state.tokens
        const figurePattern = /^(图\s*\d+(?:\.\d+)?)(?:\s+(.*))?$/

        for (let i = 0; i < tokens.length - 2; i++) {
          const open = tokens[i]
          const inline = tokens[i + 1]
          const close = tokens[i + 2]

          if (
            open.type !== 'paragraph_open' ||
            inline.type !== 'inline' ||
            close.type !== 'paragraph_close'
          ) {
            continue
          }

          const children = inline.children
          if (!children || children.length !== 1 || children[0].type !== 'image') {
            continue
          }

          const imgToken = children[0]
          const altText = (
            imgToken.content ||
            imgToken.children?.map((child) => child.content).join('') ||
            ''
          ).trim()
          const match = altText.match(figurePattern)
          if (!match) continue

          const figNum = match[1].replace(/\s+/, ' ')
          const figTitle = (match[2] || '').trim()

          open.type = 'figure_open'
          open.tag = 'figure'
          open.hidden = false
          open.attrSet('class', 'doc-figure')

          close.type = 'figure_close'
          close.tag = 'figure'
          close.hidden = false

          const captionOpen = new state.Token('figcaption_open', 'figcaption', 1)
          captionOpen.attrSet('class', 'doc-figcaption')

          const captionContent = new state.Token('html_inline', '', 0)
          const escapedNum = md.utils.escapeHtml(figNum)
          const escapedTitle = md.utils.escapeHtml(figTitle)
          captionContent.content = escapedTitle
            ? `<span class="doc-figure-num">${escapedNum}</span> ${escapedTitle}`
            : `<span class="doc-figure-num">${escapedNum}</span>`

          const captionClose = new state.Token('figcaption_close', 'figcaption', -1)

          tokens.splice(i + 2, 0, captionOpen, captionContent, captionClose)
          i += 5
        }
      })
    }
  },

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '嵌入式开发', link: '/embedded/', activeMatch: '/embedded/' }
    ],

    sidebar: {
      '/embedded/': [
        {
          text: '嵌入式开发',
          items: [
            { text: '专栏导览', link: '/embedded/' },
            { text: '硬件电路基础', link: '/embedded/hardware-circuit-basics' },
            { text: '硬件电路基础习题', link: '/embedded/hardware-circuit-exercises' },
            { text: '从零搭建计算机', link: '/embedded/computer-from-scratch' },
            { text: '从零搭建计算机习题', link: '/embedded/computer-from-scratch-exercises' }
          ]
        }
      ]
    },

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索笔记',
            buttonAriaLabel: '搜索笔记'
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清除查询条件',
            resetButtonAriaLabel: '清除查询条件',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关内容',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '输入',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '向上',
              navigateDownKeyAriaLabel: '向下',
              closeText: '关闭',
              closeKeyAriaLabel: '退出'
            }
          }
        }
      }
    },

    footer: {
      message: '体系化沉淀嵌入式与计算机技术笔记',
      copyright: '个人学习笔记'
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    lastUpdated: {
      text: '最后更新于'
    },

    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    socialLinks: [
      { icon: 'github', link: 'https://github.com/y1827432158/learning-notes' }
    ]
  }
})
