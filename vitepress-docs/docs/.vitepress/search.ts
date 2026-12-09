import type { DefaultTheme } from 'vitepress'

type SearchLabels = [string, string, string, string, string, string, string, string, string, string]
function searchLocale([search, details, reset, back, empty, select, navigate, close, up, down]: SearchLabels) {
  return {
    translations: {
      button: { buttonText: search, buttonAriaLabel: search },
      modal: {
        displayDetails: details, resetButtonTitle: reset, backButtonTitle: back, noResultsText: empty,
        footer: { selectText: select, selectKeyAriaLabel: select, navigateText: navigate,
          navigateUpKeyAriaLabel: up, navigateDownKeyAriaLabel: down, closeText: close, closeKeyAriaLabel: close }
      }
    }
  }
}

export const searchLocales: NonNullable<DefaultTheme.LocalSearchOptions['locales']> = {
  'zh': searchLocale(['搜索文档', '显示详细结果', '清空搜索', '返回', '没有找到相关结果', '选择', '切换', '关闭', '向上', '向下']),
  'ja': searchLocale(['ドキュメントを検索', '詳細を表示', '検索をクリア', '戻る', '検索結果がありません', '選択', '移動', '閉じる', '上へ', '下へ']),
  'es': searchLocale(['Buscar en la documentación', 'Mostrar detalles', 'Borrar búsqueda', 'Volver', 'Sin resultados', 'Seleccionar', 'Navegar', 'Cerrar', 'Subir', 'Bajar']),
  'pt-BR': searchLocale(['Pesquisar na documentação', 'Mostrar detalhes', 'Limpar pesquisa', 'Voltar', 'Nenhum resultado', 'Selecionar', 'Navegar', 'Fechar', 'Subir', 'Descer']),
  'de': searchLocale(['Dokumentation durchsuchen', 'Details anzeigen', 'Suche zurücksetzen', 'Zurück', 'Keine Ergebnisse', 'Auswählen', 'Navigieren', 'Schließen', 'Nach oben', 'Nach unten']),
  ar: searchLocale(['البحث في الوثائق', 'إظهار التفاصيل', 'مسح البحث', 'رجوع', 'لا توجد نتائج', 'اختيار', 'تنقّل', 'إغلاق', 'أعلى', 'أسفل']),
  'zh-Hant': searchLocale(['搜尋文件', '顯示詳細結果', '清除搜尋', '返回', '沒有相關結果', '選取', '切換', '關閉', '向上', '向下']),
  fr: searchLocale(['Rechercher dans la documentation', 'Afficher les détails', 'Effacer la recherche', 'Retour', 'Aucun résultat', 'Sélectionner', 'Naviguer', 'Fermer', 'Monter', 'Descendre']),
  ru: searchLocale(['Поиск по документации', 'Показать подробности', 'Очистить поиск', 'Назад', 'Ничего не найдено', 'Выбрать', 'Перемещение', 'Закрыть', 'Вверх', 'Вниз']),
  it: searchLocale(['Cerca nella documentazione', 'Mostra dettagli', 'Cancella ricerca', 'Indietro', 'Nessun risultato', 'Seleziona', 'Naviga', 'Chiudi', 'Su', 'Giù']),
}
