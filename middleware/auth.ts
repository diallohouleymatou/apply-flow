export default defineNuxtRouteMiddleware((to, from) => {
  const user = useSupabaseUser()

  // TEMPORARY BYPASS: Allow access even without login due to Rate Limiting
  // if (!user.value && to.path !== '/login') {
  //   return navigateTo('/login')
  // }
})
