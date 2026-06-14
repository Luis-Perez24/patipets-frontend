<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { GetAnimalDetailUseCase } from '@/application/use-cases/catalog/GetAnimalDetailUseCase'
import { AdoptionRepository } from '@/infrastructure/repositories/AdoptionRepository'
import { ApplyForAdoptionUseCase } from '@/application/use-cases/adoption/ApplyForAdoptionUseCase'
import StepIndicator from '@/components/adoption/StepIndicator.vue'
import AnimalSidebarCard from '@/components/adoption/AnimalSidebarCard.vue'
import PasoInfoPersonal from '@/components/adoption/PasoInfoPersonal.vue'
import PasoEstiloVida from '@/components/adoption/PasoEstiloVida.vue'
import PasoAcuerdo from '@/components/adoption/PasoAcuerdo.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const animalRepo = new AnimalRepository()
const detailUseCase = new GetAnimalDetailUseCase(animalRepo)
const adoptionRepo = new AdoptionRepository()
const applyUseCase = new ApplyForAdoptionUseCase(adoptionRepo)

const animal = ref(null)
const loading = ref(true)
const submitting = ref(false)
const error = ref('')
const currentStep = ref(1)

const formData = reactive({
  userName: auth.user?.name || '',
  email: auth.user?.email || '',
  phone: '',
  address: '',
  region: '',
  housingType: '',
  hasYard: '',
  hasChildren: '',
  childrenAges: '',
  hasOtherPets: '',
  otherPetsDetail: '',
  hoursAlone: '',
  caretaker: '',
  agreements: [],
  accepted: false,
  signature: '',
})

onMounted(async () => {
  try {
    animal.value = await detailUseCase.execute(route.params.id)
    if (!animal.value) {
      error.value = 'Animal no encontrado.'
    }
  } catch {
    error.value = 'Error al cargar la información.'
  } finally {
    loading.value = false
  }
})

function onUpdate(data) {
  Object.assign(formData, data)
}

function goToStep(step) {
  currentStep.value = step
}

function handleCancel() {
  router.push('/catalogo')
}

async function handleSubmit(agreementData) {
  Object.assign(formData, agreementData)
  submitting.value = true
  error.value = ''
  try {
    await applyUseCase.execute({
      animalId: animal.value.id,
      animalName: animal.value.name,
      shelterId: animal.value.shelterId,
      shelterName: animal.value.shelterName,
      userId: auth.user.id,
      userName: formData.userName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      region: formData.region,
      housingType: formData.housingType,
      hasYard: formData.hasYard,
      hasChildren: formData.hasChildren,
      childrenAges: formData.childrenAges,
      hasOtherPets: formData.hasOtherPets,
      otherPetsDetail: formData.otherPetsDetail,
      hoursAlone: formData.hoursAlone,
      caretaker: formData.caretaker,
      agreements: formData.agreements,
      signature: formData.signature,
    })
    router.push(`/adopcion-exitosa?animal=${encodeURIComponent(animal.value.name)}`)
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-8 lg:py-10">
      <div v-if="loading" class="flex items-center justify-center py-32">
        <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
      </div>

      <div v-else-if="error && !animal" class="text-center py-32">
        <p class="text-lg text-dark/60">{{ error }}</p>
      </div>

      <template v-else-if="animal">
        <div class="mb-8">
          <StepIndicator :current="currentStep" />
        </div>

        <div class="grid lg:grid-cols-3 gap-8 items-start">
          <div class="lg:col-span-2 bg-white rounded-xl border border-[#e5e2df] p-6 md:p-8">
            <div v-if="submitting" class="flex flex-col items-center justify-center py-16 gap-4">
              <div class="w-10 h-10 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
              <p class="text-dark/70">Enviando solicitud...</p>
            </div>

            <template v-else>
              <PasoInfoPersonal
                v-show="currentStep === 1"
                :data="formData"
                @update="onUpdate"
                @next="goToStep(2)"
                @cancel="handleCancel"
              />
              <PasoEstiloVida
                v-show="currentStep === 2"
                :data="formData"
                @update="onUpdate"
                @prev="goToStep(1)"
                @next="goToStep(3)"
              />
              <PasoAcuerdo
                v-show="currentStep === 3"
                :data="formData"
                @update="onUpdate"
                @prev="goToStep(2)"
                @submit="handleSubmit"
              />
            </template>

            <p v-if="error && animal" class="mt-4 text-red-600 text-sm">{{ error }}</p>
          </div>

          <div class="lg:col-span-1">
            <AnimalSidebarCard :animal="animal" />
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
